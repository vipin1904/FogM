import { PublishCommand, SNSClient } from '@aws-sdk/client-sns';
import type {
  AlertNotification,
  ConnectionAnalysisSnapshot,
  Journey,
  NotificationPreferences,
} from '../models/types.js';
import type { RiskLevel } from '../risk-engine/types.js';
import { generateId } from '../utils/crypto.js';
import { logEvent } from '../utils/logger.js';
import type { IDataStore } from './dataStore.js';

const RISK_ORDER: Record<RiskLevel, number> = {
  LOW: 0,
  MODERATE: 1,
  HIGH: 2,
  CRITICAL: 3,
};

let snsClient: SNSClient | null = null;
function getSnsClient(): SNSClient {
  if (!snsClient) {
    snsClient = new SNSClient({ region: process.env.AWS_REGION || 'ap-south-1' });
  }
  return snsClient;
}

async function publishToSnsIfConfigured(
  alert: AlertNotification,
  prefs: NotificationPreferences
): Promise<{ published: boolean; messageId?: string }> {
  const topicArn = process.env.SNS_TOPIC_ARN;
  if (!topicArn || !prefs.snsEmailOrSmsEnabled) {
    return { published: false };
  }

  try {
    const res = await getSnsClient().send(
      new PublishCommand({
        TopicArn: topicArn,
        Subject: `[FogM ${alert.riskLevel}] ${alert.title}`.slice(0, 100),
        Message: `${alert.message}\n\nRecommended Action: ${alert.recommendedAction}\nJourney: ${alert.journeyTitle}`,
        MessageAttributes: {
          riskLevel: { DataType: 'String', StringValue: alert.riskLevel },
          journeyId: { DataType: 'String', StringValue: alert.journeyId },
        },
      })
    );
    return { published: true, messageId: res.MessageId };
  } catch (err) {
    logEvent('WARN', 'SNS_PUBLISH_FAILED', {
      error: err instanceof Error ? err.message : 'Unknown SNS error',
      alertId: alert.alertId,
    });
    return { published: false };
  }
}

export interface EvaluateAlertsInput {
  store: IDataStore;
  journey: Journey;
  previousRiskByConnection: Map<string, RiskLevel>;
  previousAlternativeCountByConnection: Map<string, number>;
  preferences: NotificationPreferences;
}

/**
 * Intelligent Alert Engine:
 * - Only alerts on meaningful risk transitions, recovery to LOW, or newly discovered reachable alternatives.
 * - Deduplicates using deterministic eventKeys + conditional writes.
 */
export async function processRiskAlerts({
  store,
  journey,
  previousRiskByConnection,
  previousAlternativeCountByConnection,
  preferences,
}: EvaluateAlertsInput): Promise<AlertNotification[]> {
  if (!preferences.inAppEnabled && !preferences.snsEmailOrSmsEnabled) {
    return [];
  }

  const emittedAlerts: AlertNotification[] = [];

  for (const conn of journey.connections) {
    const prevRisk = previousRiskByConnection.get(conn.connectionId) ?? 'LOW';
    const currRisk = conn.risk.riskLevel;
    const prevRank = RISK_ORDER[prevRisk];
    const currRank = RISK_ORDER[currRisk];

    // Bucket by 15-minute window so repeated polling in the same state never spams
    const timeBucket = Math.floor(Date.now() / (15 * 60_000));

    let candidateEvent: {
      eventType: AlertNotification['eventType'];
      title: string;
      message: string;
      recommendedAction: string;
      eventKey: string;
    } | null = null;

    if (currRank > prevRank) {
      if (currRisk === 'MODERATE' && preferences.notifyOnModerate) {
        candidateEvent = {
          eventType: 'RISK_MODERATE',
          title: conn.risk.headline,
          message: conn.risk.explanation,
          recommendedAction: conn.risk.recommendedAction,
          eventKey: `${journey.journeyId}:${conn.connectionId}:RISK_MODERATE:${timeBucket}`,
        };
      } else if (currRisk === 'HIGH' && preferences.notifyOnHigh) {
        candidateEvent = {
          eventType: 'RISK_HIGH',
          title: conn.risk.headline,
          message: conn.risk.explanation,
          recommendedAction: conn.risk.recommendedAction,
          eventKey: `${journey.journeyId}:${conn.connectionId}:RISK_HIGH:${timeBucket}`,
        };
      } else if (currRisk === 'CRITICAL' && preferences.notifyOnCritical) {
        candidateEvent = {
          eventType: 'RISK_CRITICAL',
          title: `URGENT: ${conn.risk.headline}`,
          message: conn.risk.explanation,
          recommendedAction: conn.risk.recommendedAction,
          eventKey: `${journey.journeyId}:${conn.connectionId}:RISK_CRITICAL:${timeBucket}`,
        };
      }
    } else if (prevRank >= RISK_ORDER.HIGH && currRisk === 'LOW' && preferences.notifyOnRecovery) {
      candidateEvent = {
        eventType: 'CONNECTION_RECOVERED',
        title: 'Connection Safe Again',
        message: conn.risk.explanation,
        recommendedAction: 'Your connection margin has recovered. Continue as planned.',
        eventKey: `${journey.journeyId}:${conn.connectionId}:RECOVERED:${timeBucket}`,
      };
    }

    if (candidateEvent) {
      const alert = await createAndDispatchAlert(
        store,
        journey,
        conn,
        candidateEvent,
        preferences
      );
      if (alert) emittedAlerts.push(alert);
    }

    // Check if a newly reachable alternative was found while in HIGH or CRITICAL risk
    const reachableAlts = conn.alternatives.filter((a) => a.isReachable);
    const prevAltCount = previousAlternativeCountByConnection.get(conn.connectionId) ?? 0;
    if (
      (currRisk === 'HIGH' || currRisk === 'CRITICAL') &&
      reachableAlts.length > prevAltCount &&
      preferences.notifyOnAlternatives
    ) {
      const best = reachableAlts[0];
      const altEvent = {
        eventType: 'ALTERNATIVE_FOUND' as const,
        title: `Alternative Train Found: ${best.trainNumber} ${best.trainName}`,
        message: `Reachable from ${best.fromStationCode} to ${best.toStationCode} with ~${best.waitingMinutes}m transfer wait. ${best.isSimulated ? '(Simulated Demo Data)' : ''}`,
        recommendedAction: `Consider switching to Train ${best.trainNumber} if your incoming delay worsens.`,
        eventKey: `${journey.journeyId}:${conn.connectionId}:ALT:${best.trainNumber}:${timeBucket}`,
      };
      const altAlert = await createAndDispatchAlert(
        store,
        journey,
        conn,
        altEvent,
        preferences
      );
      if (altAlert) emittedAlerts.push(altAlert);
    }
  }

  return emittedAlerts;
}

async function createAndDispatchAlert(
  store: IDataStore,
  journey: Journey,
  conn: ConnectionAnalysisSnapshot,
  event: {
    eventType: AlertNotification['eventType'];
    title: string;
    message: string;
    recommendedAction: string;
    eventKey: string;
  },
  preferences: NotificationPreferences
): Promise<AlertNotification | null> {
  const alert: AlertNotification = {
    alertId: generateId('alt'),
    eventKey: event.eventKey,
    userId: journey.userId,
    journeyId: journey.journeyId,
    journeyTitle: journey.title,
    connectionId: conn.connectionId,
    riskLevel: conn.risk.riskLevel,
    eventType: event.eventType,
    title: event.title,
    message: event.message,
    recommendedAction: event.recommendedAction,
    snsPublished: false,
    read: false,
    isSimulated: journey.isDemo,
    createdAtIso: new Date().toISOString(),
  };

  const snsResult = await publishToSnsIfConfigured(alert, preferences);
  alert.snsPublished = snsResult.published;
  alert.snsMessageId = snsResult.messageId;

  const saved = await store.saveAlertIfNew(alert);
  if (!saved) {
    logEvent('INFO', 'ALERT_DEDUPLICATED', { eventKey: alert.eventKey });
    return null;
  }

  logEvent('INFO', 'ALERT_DISPATCHED', {
    alertId: alert.alertId,
    eventType: alert.eventType,
    riskLevel: alert.riskLevel,
    snsPublished: alert.snsPublished,
  });

  return alert;
}

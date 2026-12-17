import type {
  ConnectionAnalysisSnapshot,
  DemoSimulationAction,
  Journey,
  TrainLeg,
} from '../models/types.js';
import { DemoTrainDataProvider } from '../providers/demoTrainProvider.js';
import type { ITrainDataProvider } from '../providers/trainDataProvider.js';
import { calculateConnectionRisk } from '../risk-engine/calculateConnectionRisk.js';
import type { RiskLevel } from '../risk-engine/types.js';
import { generateId } from '../utils/crypto.js';
import { processRiskAlerts } from './alertEngine.js';
import { getRecommendedAlternatives } from './alternativeService.js';
import type { IDataStore } from './dataStore.js';

const RISK_PRIORITY: Record<RiskLevel, number> = {
  LOW: 0,
  MODERATE: 1,
  HIGH: 2,
  CRITICAL: 3,
};

function addMinutesIso(iso: string, minutes: number): string {
  return new Date(Date.parse(iso) + minutes * 60_000).toISOString();
}

export function getHighestRisk(connections: ConnectionAnalysisSnapshot[]): RiskLevel {
  let highest: RiskLevel = 'LOW';
  for (const c of connections) {
    if (RISK_PRIORITY[c.risk.riskLevel] > RISK_PRIORITY[highest]) {
      highest = c.risk.riskLevel;
    }
  }
  return highest;
}

export async function evaluateJourneyConnections(
  journey: Journey,
  provider: ITrainDataProvider
): Promise<Journey> {
  const nowIso = new Date().toISOString();
  const updatedLegs: TrainLeg[] = [];

  for (const leg of journey.legs) {
    const update = await provider.getLegUpdate(leg);
    updatedLegs.push({
      ...leg,
      delayMinutes: update.delayMinutes,
      delayTrendMinutesPerHour: update.delayTrendMinutesPerHour,
      predictedArrivalIso: update.predictedArrivalIso,
      predictedDepartureIso: update.predictedDepartureIso,
      arrivalPlatform: update.arrivalPlatform ?? leg.arrivalPlatform,
      departurePlatform: update.departurePlatform ?? leg.departurePlatform,
      statusText: update.statusText,
      sourceReliability: update.sourceReliability,
      lastUpdatedIso: update.lastUpdatedIso,
      isSimulated: update.isSimulated,
    });
  }

  const connections: ConnectionAnalysisSnapshot[] = [];
  for (let i = 0; i < updatedLegs.length - 1; i++) {
    const incoming = updatedLegs[i];
    const outgoing = updatedLegs[i + 1];
    const freshnessMinutes = Math.max(
      0,
      Math.round((Date.now() - Date.parse(incoming.lastUpdatedIso)) / 60_000)
    );

    const risk = calculateConnectionRisk({
      legIndex: i,
      incomingTrainNumber: incoming.trainNumber,
      incomingTrainName: incoming.trainName,
      outgoingTrainNumber: outgoing.trainNumber,
      outgoingTrainName: outgoing.trainName,
      connectingStation: {
        code: incoming.toStationCode,
        name: incoming.toStationName,
        arrivalPlatform: incoming.arrivalPlatform,
        departurePlatform: outgoing.departurePlatform,
      },
      scheduledArrivalIso: incoming.scheduledArrivalIso,
      predictedArrivalIso: incoming.predictedArrivalIso,
      connectingScheduledDepartureIso: outgoing.scheduledDepartureIso,
      connectingPredictedDepartureIso: outgoing.predictedDepartureIso,
      stationTransferMinutes: journey.customStationTransferMinutes,
      bufferMinutes: journey.preferredBufferMinutes,
      dataFreshnessMinutes: freshnessMinutes,
      sourceReliability: incoming.sourceReliability,
      delayTrendMinutesPerHour: incoming.delayTrendMinutesPerHour,
      passengerCount: journey.passengerCount,
    });

    const alternatives = await getRecommendedAlternatives(provider, incoming, outgoing, risk);

    connections.push({
      connectionId: `conn_${i}`,
      incomingLegId: incoming.legId,
      outgoingLegId: outgoing.legId,
      risk,
      alternatives,
    });
  }

  return {
    ...journey,
    legs: updatedLegs,
    connections,
    overallRiskLevel: getHighestRisk(connections),
    lastMonitoredIso: nowIso,
    updatedAtIso: nowIso,
  };
}

export async function monitorAndNotifyJourney(
  store: IDataStore,
  journey: Journey,
  provider: ITrainDataProvider
): Promise<Journey> {
  const prevRiskMap = new Map<string, RiskLevel>();
  const prevAltCountMap = new Map<string, number>();

  for (const conn of journey.connections) {
    prevRiskMap.set(conn.connectionId, conn.risk.riskLevel);
    prevAltCountMap.set(
      conn.connectionId,
      conn.alternatives.filter((a) => a.isReachable).length
    );
  }

  const evaluated = await evaluateJourneyConnections(journey, provider);
  await store.saveJourney(evaluated);

  const user = await store.getUserById(journey.userId);
  if (user) {
    await processRiskAlerts({
      store,
      journey: evaluated,
      previousRiskByConnection: prevRiskMap,
      previousAlternativeCountByConnection: prevAltCountMap,
      preferences: user.notificationPreferences,
    });
  }

  return evaluated;
}

export function applyDemoSimulationAction(
  journey: Journey,
  action: DemoSimulationAction,
  provider: DemoTrainDataProvider
): Journey {
  const legs = journey.legs.map((l) => ({ ...l }));
  const first = legs[0];
  const second = legs[1];

  switch (action) {
    case 'ON_TIME':
    case 'RESET':
      first.delayMinutes = 0;
      first.delayTrendMinutesPerHour = 0;
      first.predictedArrivalIso = first.scheduledArrivalIso;
      first.predictedDepartureIso = first.scheduledDepartureIso;
      first.arrivalPlatform = '1';
      if (second) {
        second.delayMinutes = 0;
        second.predictedDepartureIso = second.scheduledDepartureIso;
        second.predictedArrivalIso = second.scheduledArrivalIso;
        second.departurePlatform = '3';
      }
      provider.clearExtraAlternatives();
      break;

    case 'DELAY_10':
      first.delayMinutes = 10;
      first.delayTrendMinutesPerHour = 4;
      break;

    case 'DELAY_25':
      first.delayMinutes = 25;
      first.delayTrendMinutesPerHour = 8;
      break;

    case 'DELAY_45':
      first.delayMinutes = 45;
      first.delayTrendMinutesPerHour = 12;
      break;

    case 'CRITICAL_DELAY':
      first.delayMinutes = 52;
      first.delayTrendMinutesPerHour = 16;
      break;

    case 'CONNECTING_DELAYED':
      if (second) {
        second.delayMinutes = 25;
        second.predictedDepartureIso = addMinutesIso(second.scheduledDepartureIso, 25);
      }
      break;

    case 'PLATFORM_CHANGE':
      first.arrivalPlatform = '8';
      if (second) {
        second.departurePlatform = '1';
      }
      break;

    case 'ALTERNATIVE_AVAILABLE':
      if (second) {
        provider.addSimulatedAlternative({
          trainNumber: '22457',
          trainName: 'Special Express Relief (Demo)',
          fromStationCode: second.fromStationCode,
          toStationCode: second.toStationCode,
          offsetFromOriginalMinutes: 65,
          durationMinutes: 90,
          notes: 'Newly added simulated relief service with confirmed transfer window.',
        });
      }
      break;
  }

  return { ...journey, legs };
}

export async function ensureDemoJourneysForUser(
  store: IDataStore,
  userId: string,
  provider: ITrainDataProvider
): Promise<Journey[]> {
  const existing = await store.listJourneysByUser(userId);
  if (existing.length > 0) return existing;

  // Create default showcase journey: Delhi -> Haridwar -> Dehradun
  // Base times anchored to tomorrow morning relative to current time for realistic countdowns
  const baseDate = new Date();
  baseDate.setDate(baseDate.getDate() + 1);
  baseDate.setHours(4, 15, 0, 0);

  const leg1Dep = baseDate.toISOString();
  const leg1Arr = addMinutesIso(leg1Dep, 195); // 07:30
  const leg2Dep = addMinutesIso(leg1Arr, 55); // 08:25 (55m scheduled window)
  const leg2Arr = addMinutesIso(leg2Dep, 85); // 09:50

  const nowIso = new Date().toISOString();
  const sampleJourney: Journey = {
    journeyId: generateId('jrn'),
    userId,
    title: 'Delhi → Haridwar → Dehradun',
    passengerCount: 2,
    preferredBufferMinutes: 10,
    legs: [
      {
        legId: generateId('leg'),
        trainNumber: '12017',
        trainName: 'Dehradun Shatabdi Express',
        fromStationCode: 'NDLS',
        fromStationName: 'New Delhi',
        toStationCode: 'HW',
        toStationName: 'Haridwar Junction',
        scheduledDepartureIso: leg1Dep,
        predictedDepartureIso: leg1Dep,
        scheduledArrivalIso: leg1Arr,
        predictedArrivalIso: leg1Arr,
        departurePlatform: '2',
        arrivalPlatform: '1',
        delayMinutes: 0,
        delayTrendMinutesPerHour: 0,
        statusText: 'Simulated: Running on time',
        sourceReliability: 'SIMULATED_DEMO',
        lastUpdatedIso: nowIso,
        isSimulated: true,
      },
      {
        legId: generateId('leg'),
        trainNumber: '14119',
        trainName: 'Kathgodam - Dehradun Express',
        fromStationCode: 'HW',
        fromStationName: 'Haridwar Junction',
        toStationCode: 'DDN',
        toStationName: 'Dehradun',
        scheduledDepartureIso: leg2Dep,
        predictedDepartureIso: leg2Dep,
        scheduledArrivalIso: leg2Arr,
        predictedArrivalIso: leg2Arr,
        departurePlatform: '3',
        arrivalPlatform: '1',
        delayMinutes: 0,
        delayTrendMinutesPerHour: 0,
        statusText: 'Simulated: Scheduled on time',
        sourceReliability: 'SIMULATED_DEMO',
        lastUpdatedIso: nowIso,
        isSimulated: true,
      },
    ],
    connections: [],
    overallRiskLevel: 'LOW',
    status: 'ACTIVE',
    isDemo: true,
    lastMonitoredIso: nowIso,
    createdAtIso: nowIso,
    updatedAtIso: nowIso,
  };

  const evaluated = await evaluateJourneyConnections(sampleJourney, provider);
  await store.saveJourney(evaluated);
  return [evaluated];
}

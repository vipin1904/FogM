import type {
  ConnectionRiskResult,
  DataSourceReliability,
  RiskLevel,
} from '../risk-engine/types.js';

export interface NotificationPreferences {
  inAppEnabled: boolean;
  snsEmailOrSmsEnabled: boolean; // Off by default to avoid unverified/paid delivery
  notifyOnModerate: boolean;
  notifyOnHigh: boolean;
  notifyOnCritical: boolean;
  notifyOnRecovery: boolean;
  notifyOnAlternatives: boolean;
}

export interface UserRecord {
  userId: string;
  email: string;
  name: string;
  passwordHash: string;
  defaultBufferMinutes: number;
  notificationPreferences: NotificationPreferences;
  createdAtIso: string;
}

export type PublicUser = Omit<UserRecord, 'passwordHash'>;

export interface TrainLeg {
  legId: string;
  trainNumber: string;
  trainName: string;
  fromStationCode: string;
  fromStationName: string;
  toStationCode: string;
  toStationName: string;
  scheduledDepartureIso: string;
  predictedDepartureIso: string;
  scheduledArrivalIso: string;
  predictedArrivalIso: string;
  departurePlatform?: string;
  arrivalPlatform?: string;
  delayMinutes: number;
  delayTrendMinutesPerHour: number;
  statusText: string;
  sourceReliability: DataSourceReliability;
  lastUpdatedIso: string;
  isSimulated: boolean;
}

export interface AlternativeTrainOption {
  trainNumber: string;
  trainName: string;
  fromStationCode: string;
  toStationCode: string;
  scheduledDepartureIso: string;
  estimatedArrivalIso: string;
  waitingMinutes: number;
  durationMinutes: number;
  isReachable: boolean;
  confidenceLabel: 'HIGH' | 'MEDIUM' | 'LOW';
  isSimulated: boolean;
  notes: string;
}

export interface ConnectionAnalysisSnapshot {
  connectionId: string;
  incomingLegId: string;
  outgoingLegId: string;
  risk: ConnectionRiskResult;
  alternatives: AlternativeTrainOption[];
}

export interface Journey {
  journeyId: string;
  userId: string;
  title: string;
  passengerCount: number;
  preferredBufferMinutes: number;
  customStationTransferMinutes?: number;
  legs: TrainLeg[];
  connections: ConnectionAnalysisSnapshot[];
  overallRiskLevel: RiskLevel;
  status: 'ACTIVE' | 'COMPLETED' | 'ARCHIVED';
  isDemo: boolean;
  lastMonitoredIso: string;
  createdAtIso: string;
  updatedAtIso: string;
}

export interface AlertNotification {
  alertId: string;
  eventKey: string; // Used for idempotent deduplication
  userId: string;
  journeyId: string;
  journeyTitle: string;
  connectionId: string;
  riskLevel: RiskLevel;
  eventType:
    | 'RISK_MODERATE'
    | 'RISK_HIGH'
    | 'RISK_CRITICAL'
    | 'CONNECTION_RECOVERED'
    | 'ALTERNATIVE_FOUND';
  title: string;
  message: string;
  recommendedAction: string;
  snsPublished: boolean;
  snsMessageId?: string;
  read: boolean;
  isSimulated: boolean;
  createdAtIso: string;
}

export type DemoSimulationAction =
  | 'ON_TIME'
  | 'DELAY_10'
  | 'DELAY_25'
  | 'DELAY_45'
  | 'CONNECTING_DELAYED'
  | 'PLATFORM_CHANGE'
  | 'CRITICAL_DELAY'
  | 'ALTERNATIVE_AVAILABLE'
  | 'RESET';

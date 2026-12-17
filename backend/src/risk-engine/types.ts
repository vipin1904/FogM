export type RiskLevel = 'LOW' | 'MODERATE' | 'HIGH' | 'CRITICAL';

export type ConfidenceLevel = 'HIGH' | 'MEDIUM' | 'LOW';

export type DataSourceReliability =
  | 'VERIFIED_API'
  | 'SIMULATED_DEMO'
  | 'USER_REPORTED'
  | 'SCHEDULE_ONLY';

export interface StationInfo {
  code: string;
  name: string;
  arrivalPlatform?: string;
  departurePlatform?: string;
}

export interface ConnectionRiskInput {
  legIndex: number;
  incomingTrainNumber: string;
  incomingTrainName: string;
  outgoingTrainNumber: string;
  outgoingTrainName: string;
  connectingStation: StationInfo;
  scheduledArrivalIso: string;
  predictedArrivalIso: string;
  connectingScheduledDepartureIso: string;
  connectingPredictedDepartureIso?: string;
  stationTransferMinutes?: number;
  platformChangeMinutes?: number;
  bufferMinutes: number;
  dataFreshnessMinutes: number;
  sourceReliability: DataSourceReliability;
  delayTrendMinutesPerHour?: number;
  passengerCount?: number;
}

export interface ConfidenceAssessment {
  score: number; // 0-92 (never claims 100% certainty)
  level: ConfidenceLevel;
  reasons: string[];
}

export interface ConnectionRiskResult {
  legIndex: number;
  riskLevel: RiskLevel;
  scheduledTransferMinutes: number;
  availableTransferMinutes: number;
  baseStationTransferMinutes: number;
  platformChangePenaltyMinutes: number;
  trendAdjustmentMinutes: number;
  bufferMinutes: number;
  requiredTransferMinutes: number;
  remainingMarginMinutes: number;
  incomingDelayMinutes: number;
  outgoingDelayMinutes: number;
  isTransferTimeEstimated: boolean;
  isPlatformEstimated: boolean;
  isSamePlatform: boolean | null;
  confidence: ConfidenceAssessment;
  headline: string;
  explanation: string;
  recommendedAction: string;
  shouldShowAlternatives: boolean;
}

import {
  DEFAULT_DIFFERENT_PLATFORM_PENALTY_MINUTES,
  DEFAULT_STATION_TRANSFER_MINUTES,
  DEFAULT_UNKNOWN_PLATFORM_PENALTY_MINUTES,
  getStationTransferProfile,
} from './stationTransferData.js';
import type {
  ConfidenceAssessment,
  ConfidenceLevel,
  ConnectionRiskInput,
  ConnectionRiskResult,
  DataSourceReliability,
  RiskLevel,
} from './types.js';

function diffMinutes(laterIso: string, earlierIso: string): number {
  const later = Date.parse(laterIso);
  const earlier = Date.parse(earlierIso);
  if (Number.isNaN(later) || Number.isNaN(earlier)) {
    throw new Error('Invalid ISO timestamp provided to risk engine');
  }
  return Math.round((later - earlier) / 60_000);
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

function computeConfidence(
  sourceReliability: DataSourceReliability,
  dataFreshnessMinutes: number,
  isTransferTimeEstimated: boolean,
  isPlatformEstimated: boolean
): ConfidenceAssessment {
  const reasons: string[] = [];
  let baseScore: number;

  switch (sourceReliability) {
    case 'VERIFIED_API':
      baseScore = 88;
      reasons.push('Using verified railway telemetry');
      break;
    case 'SIMULATED_DEMO':
      baseScore = 80;
      reasons.push('Using simulated demo telemetry (not live railway data)');
      break;
    case 'USER_REPORTED':
      baseScore = 66;
      reasons.push('Based on user-reported delay update');
      break;
    case 'SCHEDULE_ONLY':
    default:
      baseScore = 52;
      reasons.push('Based on static timetable only; live delay unknown');
      break;
  }

  if (dataFreshnessMinutes > 30) {
    baseScore -= 22;
    reasons.push(`Update is ${dataFreshnessMinutes}m old (stale data)`);
  } else if (dataFreshnessMinutes > 12) {
    baseScore -= 10;
    reasons.push(`Update is ${dataFreshnessMinutes}m old`);
  } else {
    reasons.push('Recent status update');
  }

  if (isTransferTimeEstimated) {
    baseScore -= 5;
    reasons.push('Station transfer time is estimated');
  }

  if (isPlatformEstimated) {
    baseScore -= 6;
    reasons.push('Platform assignment not yet confirmed');
  }

  // Never claim 100% certainty for train predictions.
  const score = clamp(baseScore, 20, 92);
  let level: ConfidenceLevel = 'MEDIUM';
  if (score >= 75) level = 'HIGH';
  else if (score < 55) level = 'LOW';

  return { score, level, reasons };
}

function classifyRisk(
  availableTransferMinutes: number,
  baseAndPlatformMinutes: number,
  remainingMarginMinutes: number
): RiskLevel {
  // Physically impossible or near-impossible even without user's safety buffer
  if (availableTransferMinutes < baseAndPlatformMinutes || remainingMarginMinutes <= -5) {
    return 'CRITICAL';
  }
  // Less than required transfer + safety buffer
  if (remainingMarginMinutes < 0) {
    return 'HIGH';
  }
  // Tight window: 0 to 11 minutes of extra margin
  if (remainingMarginMinutes < 12) {
    return 'MODERATE';
  }
  return 'LOW';
}

function buildNarrative(
  input: ConnectionRiskInput,
  riskLevel: RiskLevel,
  availableTransferMinutes: number,
  requiredTransferMinutes: number,
  baseStationTransferMinutes: number,
  platformChangePenaltyMinutes: number,
  bufferMinutes: number,
  isPlatformEstimated: boolean
): { headline: string; explanation: string; recommendedAction: string } {
  const stationLabel = `${input.connectingStation.name} (${input.connectingStation.code})`;
  const platformDetail = isPlatformEstimated
    ? `${platformChangePenaltyMinutes}m estimated platform allowance`
    : platformChangePenaltyMinutes === 0
      ? '0m same-platform transfer'
      : `${platformChangePenaltyMinutes}m platform-change time`;

  const breakdown = `${baseStationTransferMinutes}m station transfer + ${platformDetail} + ${bufferMinutes}m safety buffer`;

  if (riskLevel === 'CRITICAL') {
    const headline =
      availableTransferMinutes <= 0
        ? `Missed connection likely at ${stationLabel}`
        : `Critical connection risk at ${stationLabel}`;
    const timingText =
      availableTransferMinutes <= 0
        ? `Train ${input.incomingTrainNumber} is predicted to arrive ${Math.abs(availableTransferMinutes)} minutes after Train ${input.outgoingTrainNumber} departs.`
        : `Train ${input.incomingTrainNumber} is predicted to arrive only ${availableTransferMinutes} minutes before Train ${input.outgoingTrainNumber} departs, while ${requiredTransferMinutes} minutes are needed (${breakdown}).`;

    return {
      headline,
      explanation: `Your connection is now at CRITICAL RISK. ${timingText}`,
      recommendedAction:
        'Prepare for an alternative train immediately and review reachable options below.',
    };
  }

  if (riskLevel === 'HIGH') {
    return {
      headline: `High risk of missing connection at ${stationLabel}`,
      explanation: `Your connection is now at HIGH RISK. Train ${input.incomingTrainNumber} is predicted to arrive ${availableTransferMinutes} minutes before Train ${input.outgoingTrainNumber} departs. The estimated transfer requirement is ${requiredTransferMinutes} minutes (${breakdown}). You may not have enough time to change platforms.`,
      recommendedAction:
        'Check available alternative services now and move toward the exit doors before arrival.',
    };
  }

  if (riskLevel === 'MODERATE') {
    return {
      headline: `Tight transfer window at ${stationLabel}`,
      explanation: `Your connection is at MODERATE RISK. You have ${availableTransferMinutes} minutes available versus ${requiredTransferMinutes} minutes recommended (${breakdown}).`,
      recommendedAction:
        'Continue monitoring closely and keep platform transfer details ready.',
    };
  }

  return {
    headline: `Connection on track at ${stationLabel}`,
    explanation: `Your connection is at LOW RISK. Train ${input.incomingTrainNumber} is predicted to arrive ${availableTransferMinutes} minutes before Train ${input.outgoingTrainNumber} departs, comfortably above the ${requiredTransferMinutes}-minute requirement (${breakdown}).`,
    recommendedAction: 'Proceed as planned. FogM will alert you if the margin narrows.',
  };
}

/**
 * Pure, deterministic Connection Risk Intelligence Engine.
 * Evaluates connection feasibility using actual transfer windows, station profiles,
 * platform changes, passenger buffer, delay trends, and data freshness.
 */
export function calculateConnectionRisk(input: ConnectionRiskInput): ConnectionRiskResult {
  const scheduledTransferMinutes = diffMinutes(
    input.connectingScheduledDepartureIso,
    input.scheduledArrivalIso
  );

  const effectiveConnectingDepartureIso =
    input.connectingPredictedDepartureIso ?? input.connectingScheduledDepartureIso;

  const availableTransferMinutes = diffMinutes(
    effectiveConnectingDepartureIso,
    input.predictedArrivalIso
  );

  const incomingDelayMinutes = Math.max(
    0,
    diffMinutes(input.predictedArrivalIso, input.scheduledArrivalIso)
  );

  const outgoingDelayMinutes = input.connectingPredictedDepartureIso
    ? Math.max(
        0,
        diffMinutes(input.connectingPredictedDepartureIso, input.connectingScheduledDepartureIso)
      )
    : 0;

  const stationProfile = getStationTransferProfile(input.connectingStation.code);
  const isTransferTimeEstimated =
    input.stationTransferMinutes === undefined && stationProfile === null;

  let baseStationTransferMinutes =
    input.stationTransferMinutes ??
    stationProfile?.baseTransferMinutes ??
    DEFAULT_STATION_TRANSFER_MINUTES;

  // Extra luggage / group coordination allowance for larger passenger groups
  if ((input.passengerCount ?? 1) >= 4 && input.stationTransferMinutes === undefined) {
    baseStationTransferMinutes += 3;
  }

  const arrPlatform = input.connectingStation.arrivalPlatform?.trim();
  const depPlatform = input.connectingStation.departurePlatform?.trim();

  let isSamePlatform: boolean | null = null;
  let isPlatformEstimated = false;
  let platformChangePenaltyMinutes: number;

  if (input.platformChangeMinutes !== undefined) {
    platformChangePenaltyMinutes = Math.max(0, input.platformChangeMinutes);
    isSamePlatform = platformChangePenaltyMinutes === 0;
  } else if (arrPlatform && depPlatform) {
    isSamePlatform = arrPlatform.toUpperCase() === depPlatform.toUpperCase();
    platformChangePenaltyMinutes = isSamePlatform
      ? 0
      : (stationProfile?.platformChangeMinutes ?? DEFAULT_DIFFERENT_PLATFORM_PENALTY_MINUTES);
  } else {
    isPlatformEstimated = true;
    platformChangePenaltyMinutes = DEFAULT_UNKNOWN_PLATFORM_PENALTY_MINUTES;
  }

  // Conservative trend buffer if incoming train is actively losing more time
  const trend = input.delayTrendMinutesPerHour ?? 0;
  const trendAdjustmentMinutes = trend > 0 ? clamp(Math.round(trend * 0.25), 0, 8) : 0;

  const bufferMinutes = Math.max(0, input.bufferMinutes);
  const requiredTransferMinutes =
    baseStationTransferMinutes +
    platformChangePenaltyMinutes +
    bufferMinutes +
    trendAdjustmentMinutes;

  const remainingMarginMinutes = availableTransferMinutes - requiredTransferMinutes;

  const riskLevel = classifyRisk(
    availableTransferMinutes,
    baseStationTransferMinutes + platformChangePenaltyMinutes,
    remainingMarginMinutes
  );

  const confidence = computeConfidence(
    input.sourceReliability,
    input.dataFreshnessMinutes,
    isTransferTimeEstimated,
    isPlatformEstimated
  );

  const narrative = buildNarrative(
    input,
    riskLevel,
    availableTransferMinutes,
    requiredTransferMinutes,
    baseStationTransferMinutes,
    platformChangePenaltyMinutes,
    bufferMinutes,
    isPlatformEstimated
  );

  return {
    legIndex: input.legIndex,
    riskLevel,
    scheduledTransferMinutes,
    availableTransferMinutes,
    baseStationTransferMinutes,
    platformChangePenaltyMinutes,
    trendAdjustmentMinutes,
    bufferMinutes,
    requiredTransferMinutes,
    remainingMarginMinutes,
    incomingDelayMinutes,
    outgoingDelayMinutes,
    isTransferTimeEstimated,
    isPlatformEstimated,
    isSamePlatform,
    confidence,
    headline: narrative.headline,
    explanation: narrative.explanation,
    recommendedAction: narrative.recommendedAction,
    shouldShowAlternatives: riskLevel === 'HIGH' || riskLevel === 'CRITICAL',
  };
}

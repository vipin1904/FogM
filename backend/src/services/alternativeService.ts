import type { AlternativeTrainOption, TrainLeg } from '../models/types.js';
import type { ITrainDataProvider } from '../providers/trainDataProvider.js';
import type { ConnectionRiskResult } from '../risk-engine/types.js';

export async function getRecommendedAlternatives(
  provider: ITrainDataProvider,
  incomingLeg: TrainLeg,
  outgoingLeg: TrainLeg,
  risk: ConnectionRiskResult
): Promise<AlternativeTrainOption[]> {
  if (!risk.shouldShowAlternatives) {
    return [];
  }

  // Earliest moment the passenger can reach the departure platform (predicted arrival + physical transfer)
  const physicalTransferMs =
    (risk.baseStationTransferMinutes + risk.platformChangePenaltyMinutes) * 60_000;
  const earliestReachableIso = new Date(
    Date.parse(incomingLeg.predictedArrivalIso) + physicalTransferMs
  ).toISOString();

  const options = await provider.findAlternativeTrains({
    fromStationCode: outgoingLeg.fromStationCode,
    toStationCode: outgoingLeg.toStationCode,
    earliestReachableIso,
    originalDepartureIso: outgoingLeg.scheduledDepartureIso,
  });

  // Sort reachable options first, then by shortest waiting time
  return options.sort((a, b) => {
    if (a.isReachable !== b.isReachable) return a.isReachable ? -1 : 1;
    return a.waitingMinutes - b.waitingMinutes;
  });
}

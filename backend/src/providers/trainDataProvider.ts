import type { AlternativeTrainOption, TrainLeg } from '../models/types.js';

export interface TrainStatusUpdate {
  trainNumber: string;
  delayMinutes: number;
  delayTrendMinutesPerHour: number;
  predictedArrivalIso: string;
  predictedDepartureIso: string;
  arrivalPlatform?: string;
  departurePlatform?: string;
  statusText: string;
  sourceReliability: TrainLeg['sourceReliability'];
  lastUpdatedIso: string;
  isSimulated: boolean;
}

/**
 * Provider adapter interface so FogM can plug in an authorized
 * Indian Railway API provider later without touching risk or alert logic.
 */
export interface ITrainDataProvider {
  readonly providerName: string;
  readonly isSimulated: boolean;
  getLegUpdate(leg: TrainLeg): Promise<TrainStatusUpdate>;
  findAlternativeTrains(params: {
    fromStationCode: string;
    toStationCode: string;
    earliestReachableIso: string;
    originalDepartureIso: string;
  }): Promise<AlternativeTrainOption[]>;
}

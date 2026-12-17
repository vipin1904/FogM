import type { AlternativeTrainOption, TrainLeg } from '../models/types.js';
import type { ITrainDataProvider, TrainStatusUpdate } from './trainDataProvider.js';

interface SimulatedCandidateTrain {
  trainNumber: string;
  trainName: string;
  fromStationCode: string;
  toStationCode: string;
  offsetFromOriginalMinutes: number; // e.g., +35 means 35 mins after original connecting departure
  durationMinutes: number;
  notes: string;
}

const SIMULATED_ALTERNATIVE_CATALOG: SimulatedCandidateTrain[] = [
  // Haridwar -> Dehradun
  {
    trainNumber: '12055',
    trainName: 'New Delhi - Dehradun Jan Shatabdi (Demo)',
    fromStationCode: 'HW',
    toStationCode: 'DDN',
    offsetFromOriginalMinutes: 45,
    durationMinutes: 85,
    notes: 'Simulated demo alternative departing Haridwar 45m after original train.',
  },
  {
    trainNumber: '19565',
    trainName: 'Uttaranchal Express (Demo)',
    fromStationCode: 'HW',
    toStationCode: 'DDN',
    offsetFromOriginalMinutes: 95,
    durationMinutes: 95,
    notes: 'Simulated demo express service to Dehradun.',
  },
  // Vadodara -> Ahmedabad
  {
    trainNumber: '12931',
    trainName: 'Mumbai - Ahmedabad Double Decker (Demo)',
    fromStationCode: 'BRC',
    toStationCode: 'ADI',
    offsetFromOriginalMinutes: 40,
    durationMinutes: 105,
    notes: 'Simulated demo high-frequency intercity option.',
  },
  {
    trainNumber: '22953',
    trainName: 'Gujarat Superfast Express (Demo)',
    fromStationCode: 'BRC',
    toStationCode: 'ADI',
    offsetFromOriginalMinutes: 85,
    durationMinutes: 110,
    notes: 'Simulated demo superfast service.',
  },
  // Kanpur -> New Delhi
  {
    trainNumber: '12003',
    trainName: 'Lucknow - New Delhi Shatabdi (Demo)',
    fromStationCode: 'CNB',
    toStationCode: 'NDLS',
    offsetFromOriginalMinutes: 50,
    durationMinutes: 310,
    notes: 'Simulated demo Shatabdi connection.',
  },
  {
    trainNumber: '12419',
    trainName: 'Gomti Express (Demo)',
    fromStationCode: 'CNB',
    toStationCode: 'NDLS',
    offsetFromOriginalMinutes: 105,
    durationMinutes: 350,
    notes: 'Simulated demo daytime express.',
  },
];

function addMinutesIso(iso: string, minutes: number): string {
  const ms = Date.parse(iso);
  return new Date(ms + minutes * 60_000).toISOString();
}

function diffMinutes(laterIso: string, earlierIso: string): number {
  return Math.round((Date.parse(laterIso) - Date.parse(earlierIso)) / 60_000);
}

export class DemoTrainDataProvider implements ITrainDataProvider {
  public readonly providerName = 'FogM Demo Simulator (Simulated Data)';
  public readonly isSimulated = true;
  private extraCatalog: SimulatedCandidateTrain[] = [];

  public addSimulatedAlternative(candidate: SimulatedCandidateTrain): void {
    const exists = this.extraCatalog.some(
      (c) =>
        c.trainNumber === candidate.trainNumber &&
        c.fromStationCode === candidate.fromStationCode &&
        c.toStationCode === candidate.toStationCode
    );
    if (!exists) {
      this.extraCatalog.push(candidate);
    }
  }

  public clearExtraAlternatives(): void {
    this.extraCatalog = [];
  }

  public async getLegUpdate(leg: TrainLeg): Promise<TrainStatusUpdate> {
    const nowIso = new Date().toISOString();
    return {
      trainNumber: leg.trainNumber,
      delayMinutes: leg.delayMinutes,
      delayTrendMinutesPerHour: leg.delayTrendMinutesPerHour,
      predictedArrivalIso: addMinutesIso(leg.scheduledArrivalIso, leg.delayMinutes),
      predictedDepartureIso: addMinutesIso(leg.scheduledDepartureIso, leg.delayMinutes),
      arrivalPlatform: leg.arrivalPlatform,
      departurePlatform: leg.departurePlatform,
      statusText:
        leg.delayMinutes > 0
          ? `Simulated: Running ${leg.delayMinutes}m late`
          : 'Simulated: Running on time',
      sourceReliability: 'SIMULATED_DEMO',
      lastUpdatedIso: nowIso,
      isSimulated: true,
    };
  }

  public async findAlternativeTrains(params: {
    fromStationCode: string;
    toStationCode: string;
    earliestReachableIso: string;
    originalDepartureIso: string;
  }): Promise<AlternativeTrainOption[]> {
    const fromCode = params.fromStationCode.trim().toUpperCase();
    const toCode = params.toStationCode.trim().toUpperCase();

    const pool = [...SIMULATED_ALTERNATIVE_CATALOG, ...this.extraCatalog].filter(
      (t) =>
        t.fromStationCode.toUpperCase() === fromCode &&
        t.toStationCode.toUpperCase() === toCode
    );

    // If the user created a custom route not in the catalog, generate honest generic simulated options
    // clearly labeled as simulated demo placeholders (never claimed as real IRCTC schedules).
    const candidates: SimulatedCandidateTrain[] =
      pool.length > 0
        ? pool
        : [
            {
              trainNumber: '90001-SIM',
              trainName: `${fromCode} - ${toCode} Demo Intercity Express`,
              fromStationCode: fromCode,
              toStationCode: toCode,
              offsetFromOriginalMinutes: 55,
              durationMinutes: 120,
              notes:
                'Simulated placeholder alternative for custom route. Connect a verified railway API for live schedules.',
            },
          ];

    return candidates.map((c) => {
      const scheduledDepartureIso = addMinutesIso(
        params.originalDepartureIso,
        c.offsetFromOriginalMinutes
      );
      const estimatedArrivalIso = addMinutesIso(scheduledDepartureIso, c.durationMinutes);
      const waitingMinutes = diffMinutes(scheduledDepartureIso, params.earliestReachableIso);
      const isReachable = waitingMinutes >= 0;

      return {
        trainNumber: c.trainNumber,
        trainName: c.trainName,
        fromStationCode: c.fromStationCode,
        toStationCode: c.toStationCode,
        scheduledDepartureIso,
        estimatedArrivalIso,
        waitingMinutes: Math.max(0, waitingMinutes),
        durationMinutes: c.durationMinutes,
        isReachable,
        confidenceLabel: 'MEDIUM',
        isSimulated: true,
        notes: isReachable
          ? `${c.notes} (Simulated data — verify on NTES/IRCTC before boarding.)`
          : `Departs ${Math.abs(waitingMinutes)}m before your earliest feasible transfer.`,
      };
    });
  }
}

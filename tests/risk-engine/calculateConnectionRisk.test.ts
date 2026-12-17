import { describe, expect, it } from 'vitest';
import { calculateConnectionRisk } from '../../backend/src/risk-engine/calculateConnectionRisk.js';
import type { ConnectionRiskInput } from '../../backend/src/risk-engine/types.js';

function makeBaseInput(overrides: Partial<ConnectionRiskInput> = {}): ConnectionRiskInput {
  return {
    legIndex: 0,
    incomingTrainNumber: '12017',
    incomingTrainName: 'Dehradun Shatabdi Express',
    outgoingTrainNumber: '14119',
    outgoingTrainName: 'Kathgodam - Dehradun Express',
    connectingStation: {
      code: 'HW',
      name: 'Haridwar Junction',
      arrivalPlatform: '1',
      departurePlatform: '3',
    },
    scheduledArrivalIso: '2026-12-18T07:30:00+05:30',
    predictedArrivalIso: '2026-12-18T07:30:00+05:30',
    connectingScheduledDepartureIso: '2026-12-18T08:25:00+05:30',
    bufferMinutes: 10,
    dataFreshnessMinutes: 2,
    sourceReliability: 'SIMULATED_DEMO',
    ...overrides,
  };
}

describe('Connection Risk Intelligence Engine', () => {
  it('classifies on-time Delhi -> Haridwar -> Dehradun connection as LOW risk', () => {
    const result = calculateConnectionRisk(makeBaseInput());

    // HW profile: 10m base + 5m platform change (PF 1 -> 3) + 10m buffer = 25m required
    expect(result.scheduledTransferMinutes).toBe(55);
    expect(result.availableTransferMinutes).toBe(55);
    expect(result.requiredTransferMinutes).toBe(25);
    expect(result.remainingMarginMinutes).toBe(30);
    expect(result.riskLevel).toBe('LOW');
    expect(result.shouldShowAlternatives).toBe(false);
    expect(result.isTransferTimeEstimated).toBe(false);
    expect(result.isPlatformEstimated).toBe(false);
    expect(result.isSamePlatform).toBe(false);
  });

  it('classifies a tightening transfer window (25m delay -> 30m available) as MODERATE risk', () => {
    const result = calculateConnectionRisk(
      makeBaseInput({
        predictedArrivalIso: '2026-12-18T07:55:00+05:30',
      })
    );

    expect(result.availableTransferMinutes).toBe(30);
    expect(result.requiredTransferMinutes).toBe(25);
    expect(result.remainingMarginMinutes).toBe(5);
    expect(result.riskLevel).toBe('MODERATE');
    expect(result.shouldShowAlternatives).toBe(false);
  });

  it('classifies 33m delay (22m available vs 25m required, -3m margin) as HIGH risk', () => {
    const result = calculateConnectionRisk(
      makeBaseInput({
        predictedArrivalIso: '2026-12-18T08:03:00+05:30',
      })
    );

    expect(result.availableTransferMinutes).toBe(22);
    expect(result.requiredTransferMinutes).toBe(25);
    expect(result.remainingMarginMinutes).toBe(-3);
    expect(result.riskLevel).toBe('HIGH');
    expect(result.shouldShowAlternatives).toBe(true);
    expect(result.explanation).toContain('HIGH RISK');
  });

  it('classifies 45m delay (10m available < 15m physical transfer) as CRITICAL risk', () => {
    const result = calculateConnectionRisk(
      makeBaseInput({
        predictedArrivalIso: '2026-12-18T08:15:00+05:30',
      })
    );

    expect(result.availableTransferMinutes).toBe(10);
    expect(result.riskLevel).toBe('CRITICAL');
    expect(result.shouldShowAlternatives).toBe(true);
    expect(result.explanation).toContain('CRITICAL RISK');
  });

  it('classifies negative available time (missed connection) as CRITICAL with clear message', () => {
    const result = calculateConnectionRisk(
      makeBaseInput({
        predictedArrivalIso: '2026-12-18T08:35:00+05:30',
      })
    );

    expect(result.availableTransferMinutes).toBe(-10);
    expect(result.riskLevel).toBe('CRITICAL');
    expect(result.explanation).toContain('10 minutes after');
  });

  it('accounts for connecting train also being delayed and recovers feasibility', () => {
    const result = calculateConnectionRisk(
      makeBaseInput({
        predictedArrivalIso: '2026-12-18T08:15:00+05:30', // +45m incoming
        connectingPredictedDepartureIso: '2026-12-18T08:55:00+05:30', // +30m outgoing
      })
    );

    expect(result.incomingDelayMinutes).toBe(45);
    expect(result.outgoingDelayMinutes).toBe(30);
    expect(result.availableTransferMinutes).toBe(40);
    expect(result.remainingMarginMinutes).toBe(15);
    expect(result.riskLevel).toBe('LOW');
  });

  it('removes platform change penalty when arrival and departure platforms match', () => {
    const result = calculateConnectionRisk(
      makeBaseInput({
        connectingStation: {
          code: 'HW',
          name: 'Haridwar Junction',
          arrivalPlatform: '2',
          departurePlatform: '2',
        },
      })
    );

    expect(result.isSamePlatform).toBe(true);
    expect(result.platformChangePenaltyMinutes).toBe(0);
    expect(result.requiredTransferMinutes).toBe(20);
  });

  it('flags estimated station transfer time and platform when unknown', () => {
    const result = calculateConnectionRisk(
      makeBaseInput({
        connectingStation: {
          code: 'RK',
          name: 'Roorkee',
        },
      })
    );

    expect(result.isTransferTimeEstimated).toBe(true);
    expect(result.isPlatformEstimated).toBe(true);
    expect(result.isSamePlatform).toBeNull();
  });

  it('reduces confidence for stale data and never claims 100% certainty', () => {
    const fresh = calculateConnectionRisk(
      makeBaseInput({ sourceReliability: 'VERIFIED_API', dataFreshnessMinutes: 1 })
    );
    const stale = calculateConnectionRisk(
      makeBaseInput({ sourceReliability: 'SCHEDULE_ONLY', dataFreshnessMinutes: 45 })
    );

    expect(fresh.confidence.score).toBeLessThanOrEqual(92);
    expect(fresh.confidence.level).toBe('HIGH');
    expect(stale.confidence.level).toBe('LOW');
    expect(stale.confidence.score).toBeLessThan(fresh.confidence.score);
  });

  it('adds conservative buffer when delay trend is worsening', () => {
    const steady = calculateConnectionRisk(makeBaseInput({ delayTrendMinutesPerHour: 0 }));
    const worsening = calculateConnectionRisk(makeBaseInput({ delayTrendMinutesPerHour: 16 }));

    expect(worsening.trendAdjustmentMinutes).toBe(4);
    expect(worsening.requiredTransferMinutes).toBe(steady.requiredTransferMinutes + 4);
  });

  it('throws on invalid ISO timestamps', () => {
    expect(() =>
      calculateConnectionRisk(makeBaseInput({ predictedArrivalIso: 'not-a-date' }))
    ).toThrow('Invalid ISO timestamp');
  });
});

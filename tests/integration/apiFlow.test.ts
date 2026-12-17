import { describe, expect, it } from 'vitest';
import { FogmRouter } from '../../backend/src/functions/routerCore.js';
import { DemoTrainDataProvider } from '../../backend/src/providers/demoTrainProvider.js';
import { InMemoryDataStore } from '../../backend/src/services/dataStore.js';

describe('FogM End-to-End API & Alert Deduplication Flow', () => {
  it('completes demo login, delay escalation, alternative recommendations, and alert deduplication', async () => {
    const store = new InMemoryDataStore();
    const provider = new DemoTrainDataProvider();
    const router = new FogmRouter(store, provider);

    // 1. Demo login
    const loginRes = await router.handle({
      method: 'POST',
      path: '/api/auth/demo-login',
    });
    expect(loginRes.statusCode).toBe(200);
    const { token } = loginRes.body as { token: string };
    const authHeader = `Bearer ${token}`;

    // 2. List pre-seeded demo journey (Delhi -> Haridwar -> Dehradun)
    const listRes = await router.handle({
      method: 'GET',
      path: '/api/journeys',
      authHeader,
    });
    expect(listRes.statusCode).toBe(200);
    const journeys = (listRes.body as { journeys: Array<{ journeyId: string; overallRiskLevel: string }> }).journeys;
    expect(journeys.length).toBeGreaterThan(0);
    const journeyId = journeys[0].journeyId;
    expect(journeys[0].overallRiskLevel).toBe('LOW');

    // 3. Simulate 25m delay -> MODERATE
    const modRes = await router.handle({
      method: 'POST',
      path: `/api/journeys/${journeyId}/simulate`,
      authHeader,
      body: { action: 'DELAY_25' },
    });
    expect(modRes.statusCode).toBe(200);
    expect((modRes.body as { journey: { overallRiskLevel: string } }).journey.overallRiskLevel).toBe('MODERATE');

    // 4. Simulate 45m delay -> CRITICAL + alternatives + alert
    const critRes = await router.handle({
      method: 'POST',
      path: `/api/journeys/${journeyId}/simulate`,
      authHeader,
      body: { action: 'DELAY_45' },
    });
    expect(critRes.statusCode).toBe(200);
    const critJourney = (critRes.body as {
      journey: {
        overallRiskLevel: string;
        connections: Array<{ alternatives: Array<{ isReachable: boolean; isSimulated: boolean }> }>;
      };
    }).journey;
    expect(critJourney.overallRiskLevel).toBe('CRITICAL');
    expect(critJourney.connections[0].alternatives.some((a) => a.isReachable && a.isSimulated)).toBe(true);

    // Check alerts generated
    const alertsBeforeRes = await router.handle({
      method: 'GET',
      path: '/api/notifications',
      authHeader,
    });
    const alertsBefore = (alertsBeforeRes.body as { alerts: unknown[] }).alerts;
    expect(alertsBefore.length).toBeGreaterThanOrEqual(1);

    // 5. Repeat CRITICAL simulation -> MUST NOT emit duplicate alert
    await router.handle({
      method: 'POST',
      path: `/api/journeys/${journeyId}/simulate`,
      authHeader,
      body: { action: 'DELAY_45' },
    });
    const alertsAfterRes = await router.handle({
      method: 'GET',
      path: '/api/notifications',
      authHeader,
    });
    const alertsAfter = (alertsAfterRes.body as { alerts: unknown[] }).alerts;
    expect(alertsAfter.length).toBe(alertsBefore.length);

    // 6. Simulate ON_TIME recovery -> emits recovery alert
    const recRes = await router.handle({
      method: 'POST',
      path: `/api/journeys/${journeyId}/simulate`,
      authHeader,
      body: { action: 'ON_TIME' },
    });
    expect((recRes.body as { journey: { overallRiskLevel: string } }).journey.overallRiskLevel).toBe('LOW');

    const alertsRecoveredRes = await router.handle({
      method: 'GET',
      path: '/api/notifications',
      authHeader,
    });
    const alertsRecovered = (alertsRecoveredRes.body as { alerts: Array<{ eventType: string }> }).alerts;
    expect(alertsRecovered.some((a) => a.eventType === 'CONNECTION_RECOVERED')).toBe(true);
  });
});

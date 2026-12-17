import type { ScheduledEvent } from 'aws-lambda';
import { DemoTrainDataProvider } from '../providers/demoTrainProvider.js';
import { getDataStore } from '../services/dataStore.js';
import { monitorAndNotifyJourney } from '../services/journeyService.js';
import { logEvent } from '../utils/logger.js';

const demoProvider = new DemoTrainDataProvider();

/**
 * EventBridge scheduled Lambda handler.
 * Periodically evaluates all active journeys, updates risk states in DynamoDB,
 * and dispatches deduplicated alerts to Amazon SNS / in-app store.
 */
export async function handler(_event: ScheduledEvent): Promise<{ processed: number }> {
  const store = getDataStore();
  const activeJourneys = await store.listAllActiveJourneys();

  logEvent('INFO', 'MONITOR_BATCH_STARTED', { count: activeJourneys.length });

  let processed = 0;
  for (const journey of activeJourneys) {
    try {
      await monitorAndNotifyJourney(store, journey, demoProvider);
      processed++;
    } catch (err) {
      logEvent('ERROR', 'MONITOR_JOURNEY_FAILED', {
        journeyId: journey.journeyId,
        error: err instanceof Error ? err.message : 'Unknown error',
      });
    }
  }

  logEvent('INFO', 'MONITOR_BATCH_COMPLETED', { processed });
  return { processed };
}

import type { APIGatewayProxyEventV2, APIGatewayProxyResultV2 } from 'aws-lambda';
import { DemoTrainDataProvider } from '../providers/demoTrainProvider.js';
import { getDataStore } from '../services/dataStore.js';
import { logEvent } from '../utils/logger.js';
import { jsonResponse, parseJsonBody } from './httpHelpers.js';
import { FogmRouter } from './routerCore.js';

const demoProvider = new DemoTrainDataProvider();

export async function handler(
  event: APIGatewayProxyEventV2
): Promise<APIGatewayProxyResultV2> {
  try {
    const store = getDataStore();
    const router = new FogmRouter(store, demoProvider);

    const path = event.rawPath || '/';
    const method = event.requestContext?.http?.method || 'GET';
    const authHeader =
      event.headers?.authorization || event.headers?.Authorization;
    const body = parseJsonBody(event.body);

    const result = await router.handle({ method, path, authHeader, body });
    return jsonResponse(result.statusCode, result.body);
  } catch (err) {
    logEvent('ERROR', 'API_HANDLER_ERROR', {
      error: err instanceof Error ? err.message : 'Unknown error',
    });
    return jsonResponse(500, { error: 'Internal server error' });
  }
}

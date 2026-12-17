import type { Journey, PublicUser, UserRecord } from '../models/types.js';
import { DemoTrainDataProvider } from '../providers/demoTrainProvider.js';
import {
  applyDemoSimulationAction,
  ensureDemoJourneysForUser,
  evaluateJourneyConnections,
  monitorAndNotifyJourney,
} from '../services/journeyService.js';
import type { IDataStore } from '../services/dataStore.js';
import {
  generateId,
  hashPassword,
  signJwt,
  verifyJwt,
  verifyPassword,
} from '../utils/crypto.js';
import { logEvent } from '../utils/logger.js';
import {
  createJourneySchema,
  loginSchema,
  registerSchema,
  simulateSchema,
  updatePreferencesSchema,
} from '../utils/validation.js';

export interface RouteRequest {
  method: string;
  path: string;
  authHeader?: string;
  body?: unknown;
}

export interface RouteResponse {
  statusCode: number;
  body: unknown;
}

function toPublicUser(user: UserRecord): PublicUser {
  const { passwordHash: _, ...pub } = user;
  return pub;
}

export class FogmRouter {
  constructor(
    private store: IDataStore,
    private demoProvider: DemoTrainDataProvider
  ) {}

  private authenticate(authHeader?: string): string | null {
    if (!authHeader?.startsWith('Bearer ')) return null;
    const payload = verifyJwt(authHeader.slice(7).trim());
    return payload?.sub ?? null;
  }

  async handle(req: RouteRequest): Promise<RouteResponse> {
    const method = req.method.toUpperCase();
    const path = req.path.replace(/\/+$/, '') || '/';

    if (method === 'OPTIONS') {
      return { statusCode: 204, body: null };
    }

    if (method === 'GET' && path === '/api/health') {
      return {
        statusCode: 200,
        body: {
          ok: true,
          service: 'fogm-api',
          mode: process.env.FOGM_MODE || 'demo',
          provider: this.demoProvider.providerName,
          timestamp: new Date().toISOString(),
        },
      };
    }

    // Auth endpoints
    if (method === 'POST' && path === '/api/auth/register') {
      const parsed = registerSchema.safeParse(req.body);
      if (!parsed.success) {
        return { statusCode: 400, body: { error: 'Invalid registration data', details: parsed.error.flatten() } };
      }
      const existing = await this.store.getUserByEmail(parsed.data.email);
      if (existing) {
        return { statusCode: 409, body: { error: 'An account with this email already exists' } };
      }
      const user: UserRecord = {
        userId: generateId('usr'),
        email: parsed.data.email.toLowerCase(),
        name: parsed.data.name,
        passwordHash: hashPassword(parsed.data.password),
        defaultBufferMinutes: 10,
        notificationPreferences: {
          inAppEnabled: true,
          snsEmailOrSmsEnabled: false,
          notifyOnModerate: false,
          notifyOnHigh: true,
          notifyOnCritical: true,
          notifyOnRecovery: true,
          notifyOnAlternatives: true,
        },
        createdAtIso: new Date().toISOString(),
      };
      await this.store.saveUser(user);
      const token = signJwt(user.userId, user.email);
      return { statusCode: 201, body: { token, user: toPublicUser(user) } };
    }

    if (method === 'POST' && path === '/api/auth/login') {
      const parsed = loginSchema.safeParse(req.body);
      if (!parsed.success) {
        return { statusCode: 400, body: { error: 'Email and password are required' } };
      }
      const user = await this.store.getUserByEmail(parsed.data.email);
      if (!user || !verifyPassword(parsed.data.password, user.passwordHash)) {
        return { statusCode: 401, body: { error: 'Invalid email or password' } };
      }
      if (user.userId === 'usr_demo_passenger') {
        await ensureDemoJourneysForUser(this.store, user.userId, this.demoProvider);
      }
      const token = signJwt(user.userId, user.email);
      return { statusCode: 200, body: { token, user: toPublicUser(user) } };
    }

    if (method === 'POST' && path === '/api/auth/demo-login') {
      const user = await this.store.getUserByEmail('demo@fogm.in');
      if (!user) {
        return { statusCode: 500, body: { error: 'Demo user not initialized' } };
      }
      await ensureDemoJourneysForUser(this.store, user.userId, this.demoProvider);
      const token = signJwt(user.userId, user.email);
      return { statusCode: 200, body: { token, user: toPublicUser(user) } };
    }

    // Protected routes below
    const userId = this.authenticate(req.authHeader);
    if (!userId) {
      return { statusCode: 401, body: { error: 'Authentication required' } };
    }

    // User profile & preferences
    if (method === 'GET' && path === '/api/me') {
      const user = await this.store.getUserById(userId);
      if (!user) return { statusCode: 404, body: { error: 'User not found' } };
      return { statusCode: 200, body: { user: toPublicUser(user) } };
    }

    if (method === 'PUT' && path === '/api/me') {
      const parsed = updatePreferencesSchema.safeParse(req.body);
      if (!parsed.success) {
        return { statusCode: 400, body: { error: 'Invalid settings payload', details: parsed.error.flatten() } };
      }
      const user = await this.store.getUserById(userId);
      if (!user) return { statusCode: 404, body: { error: 'User not found' } };
      const updated: UserRecord = {
        ...user,
        name: parsed.data.name ?? user.name,
        defaultBufferMinutes: parsed.data.defaultBufferMinutes ?? user.defaultBufferMinutes,
        notificationPreferences: parsed.data.notificationPreferences ?? user.notificationPreferences,
      };
      await this.store.saveUser(updated);
      return { statusCode: 200, body: { user: toPublicUser(updated) } };
    }

    // Journeys
    if (method === 'GET' && path === '/api/journeys') {
      const journeys = await this.store.listJourneysByUser(userId);
      return { statusCode: 200, body: { journeys } };
    }

    if (method === 'POST' && path === '/api/journeys') {
      const parsed = createJourneySchema.safeParse(req.body);
      if (!parsed.success) {
        return { statusCode: 400, body: { error: 'Invalid journey data', details: parsed.error.flatten() } };
      }
      const nowIso = new Date().toISOString();
      const firstFrom = parsed.data.legs[0].fromStationName;
      const midStations = parsed.data.legs.slice(0, -1).map((l) => l.toStationName);
      const lastTo = parsed.data.legs[parsed.data.legs.length - 1].toStationName;
      const autoTitle = [firstFrom, ...midStations, lastTo].join(' → ');

      const journey: Journey = {
        journeyId: generateId('jrn'),
        userId,
        title: parsed.data.title || autoTitle,
        passengerCount: parsed.data.passengerCount,
        preferredBufferMinutes: parsed.data.preferredBufferMinutes,
        customStationTransferMinutes: parsed.data.customStationTransferMinutes,
        legs: parsed.data.legs.map((l) => ({
          ...l,
          legId: generateId('leg'),
          predictedDepartureIso: l.scheduledDepartureIso,
          predictedArrivalIso: l.scheduledArrivalIso,
          delayMinutes: 0,
          delayTrendMinutesPerHour: 0,
          statusText: 'Simulated: Scheduled on time',
          sourceReliability: 'SIMULATED_DEMO',
          lastUpdatedIso: nowIso,
          isSimulated: true,
        })),
        connections: [],
        overallRiskLevel: 'LOW',
        status: 'ACTIVE',
        isDemo: parsed.data.isDemo,
        lastMonitoredIso: nowIso,
        createdAtIso: nowIso,
        updatedAtIso: nowIso,
      };

      const evaluated = await evaluateJourneyConnections(journey, this.demoProvider);
      await this.store.saveJourney(evaluated);
      return { statusCode: 201, body: { journey: evaluated } };
    }

    const journeyMatch = path.match(/^\/api\/journeys\/([^/]+)$/);
    if (journeyMatch) {
      const journeyId = journeyMatch[1];
      const existing = await this.store.getJourney(journeyId);
      if (!existing || existing.userId !== userId) {
        return { statusCode: 404, body: { error: 'Journey not found' } };
      }
      if (method === 'GET') {
        return { statusCode: 200, body: { journey: existing } };
      }
      if (method === 'DELETE') {
        await this.store.deleteJourney(journeyId);
        return { statusCode: 200, body: { deleted: true } };
      }
    }

    const simulateMatch = path.match(/^\/api\/journeys\/([^/]+)\/simulate$/);
    if (simulateMatch && method === 'POST') {
      const journeyId = simulateMatch[1];
      const existing = await this.store.getJourney(journeyId);
      if (!existing || existing.userId !== userId) {
        return { statusCode: 404, body: { error: 'Journey not found' } };
      }
      const parsed = simulateSchema.safeParse(req.body);
      if (!parsed.success) {
        return { statusCode: 400, body: { error: 'Invalid simulation action' } };
      }
      const mutated = applyDemoSimulationAction(existing, parsed.data.action, this.demoProvider);
      const updated = await monitorAndNotifyJourney(this.store, mutated, this.demoProvider);
      logEvent('INFO', 'DEMO_SIMULATION_APPLIED', {
        journeyId,
        action: parsed.data.action,
        overallRiskLevel: updated.overallRiskLevel,
      });
      return { statusCode: 200, body: { journey: updated } };
    }

    const monitorMatch = path.match(/^\/api\/journeys\/([^/]+)\/monitor$/);
    if (monitorMatch && method === 'POST') {
      const journeyId = monitorMatch[1];
      const existing = await this.store.getJourney(journeyId);
      if (!existing || existing.userId !== userId) {
        return { statusCode: 404, body: { error: 'Journey not found' } };
      }
      const updated = await monitorAndNotifyJourney(this.store, existing, this.demoProvider);
      return { statusCode: 200, body: { journey: updated } };
    }

    // Notifications
    if (method === 'GET' && path === '/api/notifications') {
      const alerts = await this.store.listAlertsByUser(userId);
      return { statusCode: 200, body: { alerts } };
    }

    if (method === 'POST' && path === '/api/notifications/read-all') {
      await this.store.markAllAlertsRead(userId);
      return { statusCode: 200, body: { ok: true } };
    }

    const readAlertMatch = path.match(/^\/api\/notifications\/([^/]+)\/read$/);
    if (readAlertMatch && method === 'POST') {
      const ok = await this.store.markAlertRead(readAlertMatch[1], userId);
      return ok ? { statusCode: 200, body: { ok: true } } : { statusCode: 404, body: { error: 'Alert not found' } };
    }

    return { statusCode: 404, body: { error: `Route not found: ${method} ${path}` } };
  }
}

import type {
  AlertNotification,
  DemoSimulationAction,
  Journey,
  NotificationPreferences,
  User,
} from '../types/fogm';

const API_BASE = import.meta.env.VITE_API_BASE_URL || '';

function getToken(): string | null {
  return localStorage.getItem('fogm_token');
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string> | undefined),
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  if (!res.ok) {
    const errBody = await res.json().catch(() => ({ error: res.statusText }));
    throw new Error(errBody.error || `Request failed (${res.status})`);
  }

  if (res.status === 204) return undefined as T;
  return res.json() as Promise<T>;
}

export const api = {
  register: (data: { name: string; email: string; password: string }) =>
    request<{ token: string; user: User }>('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  login: (data: { email: string; password: string }) =>
    request<{ token: string; user: User }>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  demoLogin: () =>
    request<{ token: string; user: User }>('/api/auth/demo-login', {
      method: 'POST',
    }),

  getMe: () => request<{ user: User }>('/api/me'),

  updateMe: (data: {
    name?: string;
    defaultBufferMinutes?: number;
    notificationPreferences?: NotificationPreferences;
  }) =>
    request<{ user: User }>('/api/me', {
      method: 'PUT',
      body: JSON.stringify(data),
    }),

  listJourneys: () => request<{ journeys: Journey[] }>('/api/journeys'),

  getJourney: (id: string) => request<{ journey: Journey }>(`/api/journeys/${id}`),

  createJourney: (payload: {
    title?: string;
    passengerCount: number;
    preferredBufferMinutes: number;
    customStationTransferMinutes?: number;
    isDemo: boolean;
    legs: Array<{
      trainNumber: string;
      trainName: string;
      fromStationCode: string;
      fromStationName: string;
      toStationCode: string;
      toStationName: string;
      scheduledDepartureIso: string;
      scheduledArrivalIso: string;
      departurePlatform?: string;
      arrivalPlatform?: string;
    }>;
  }) =>
    request<{ journey: Journey }>('/api/journeys', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  deleteJourney: (id: string) =>
    request<{ deleted: boolean }>(`/api/journeys/${id}`, {
      method: 'DELETE',
    }),

  simulateJourney: (id: string, action: DemoSimulationAction) =>
    request<{ journey: Journey }>(`/api/journeys/${id}/simulate`, {
      method: 'POST',
      body: JSON.stringify({ action }),
    }),

  monitorJourney: (id: string) =>
    request<{ journey: Journey }>(`/api/journeys/${id}/monitor`, {
      method: 'POST',
    }),

  listNotifications: () => request<{ alerts: AlertNotification[] }>('/api/notifications'),

  markNotificationRead: (id: string) =>
    request<{ ok: boolean }>(`/api/notifications/${id}/read`, { method: 'POST' }),

  markAllNotificationsRead: () =>
    request<{ ok: boolean }>('/api/notifications/read-all', { method: 'POST' }),
};

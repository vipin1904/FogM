const API_BASE = import.meta.env.VITE_API_BASE_URL || '';
function getToken() {
    return localStorage.getItem('fogm_token');
}
async function request(path, options = {}) {
    const token = getToken();
    const headers = {
        'Content-Type': 'application/json',
        ...options.headers,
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
    if (res.status === 204)
        return undefined;
    return res.json();
}
export const api = {
    register: (data) => request('/api/auth/register', {
        method: 'POST',
        body: JSON.stringify(data),
    }),
    login: (data) => request('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify(data),
    }),
    demoLogin: () => request('/api/auth/demo-login', {
        method: 'POST',
    }),
    getMe: () => request('/api/me'),
    updateMe: (data) => request('/api/me', {
        method: 'PUT',
        body: JSON.stringify(data),
    }),
    listJourneys: () => request('/api/journeys'),
    getJourney: (id) => request(`/api/journeys/${id}`),
    createJourney: (payload) => request('/api/journeys', {
        method: 'POST',
        body: JSON.stringify(payload),
    }),
    deleteJourney: (id) => request(`/api/journeys/${id}`, {
        method: 'DELETE',
    }),
    simulateJourney: (id, action) => request(`/api/journeys/${id}/simulate`, {
        method: 'POST',
        body: JSON.stringify({ action }),
    }),
    monitorJourney: (id) => request(`/api/journeys/${id}/monitor`, {
        method: 'POST',
    }),
    listNotifications: () => request('/api/notifications'),
    markNotificationRead: (id) => request(`/api/notifications/${id}/read`, { method: 'POST' }),
    markAllNotificationsRead: () => request('/api/notifications/read-all', { method: 'POST' }),
};

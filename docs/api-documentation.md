# FogM API Documentation

Base URL (local): `http://localhost:4000`
Base URL (AWS): `https://<api-id>.execute-api.<region>.amazonaws.com/<env>`

All protected routes require `Authorization: Bearer <jwt_token>`.

## Health & Auth

### `GET /api/health`
Returns service status, active mode (`demo` or `aws`), and active train data provider name.

### `POST /api/auth/register`
Body: `{ "name": "Aarav Sharma", "email": "aarav@example.com", "password": "secret" }`
Returns `201`: `{ "token": "...", "user": { ... } }`

### `POST /api/auth/login`
Body: `{ "email": "aarav@example.com", "password": "secret" }`
Returns `200`: `{ "token": "...", "user": { ... } }`

### `POST /api/auth/demo-login`
Signs in as the pre-seeded demo passenger (`demo@fogm.in`) and ensures the sample `Delhi → Haridwar → Dehradun` journey is ready.

## User Profile & Preferences

### `GET /api/me`
Returns the authenticated passenger profile and notification preferences.

### `PUT /api/me`
Body: `{ "name"?: string, "defaultBufferMinutes"?: number, "notificationPreferences"?: NotificationPreferences }`

## Journeys & Risk Analysis

### `GET /api/journeys`
Lists all journeys belonging to the authenticated passenger.

### `POST /api/journeys`
Creates a multi-leg journey (2–5 legs) and immediately evaluates connection risks.

### `GET /api/journeys/:id`
Returns full journey details, legs, `connections[].risk`, and `connections[].alternatives`.

### `DELETE /api/journeys/:id`
Deletes a journey.

### `POST /api/journeys/:id/simulate`
Applies a Demo Mode simulation event and triggers deduplicated alert evaluation.
Body: `{ "action": "ON_TIME" | "DELAY_10" | "DELAY_25" | "DELAY_45" | "CONNECTING_DELAYED" | "PLATFORM_CHANGE" | "CRITICAL_DELAY" | "ALTERNATIVE_AVAILABLE" | "RESET" }`

### `POST /api/journeys/:id/monitor`
Re-evaluates the journey against the active train data provider.

## Notifications

### `GET /api/notifications`
Lists all deduplicated alerts for the authenticated passenger.

### `POST /api/notifications/:id/read`
Marks a single alert as read.

### `POST /api/notifications/read-all`
Marks all alerts as read.

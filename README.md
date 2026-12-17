# FogM — Never Miss Your Connection

**Intelligent Train Connection Risk & Alert System for Indian Railway Passengers**  
*Built for WeMakeDevs Winter Hacks 2026 in collaboration with AWS Builder Center*

---

## Problem Statement

When travelling on two or more connecting trains, a delay on the first train creates uncertainty:
- Is my connecting train still reachable?
- How much time do I realistically have to change platforms?
- Will the connecting train also be delayed?
- What alternative train can I take if I miss it?
- When should I actually be alerted without getting spammed on every 2-minute slip?

**Core Principle:** *Detect the risk early. Understand the connection. Recommend the next best action. Notify only when necessary.*

---

## Key Features

- **Connection Risk Intelligence Engine (`backend/src/risk-engine/`):** Calculates actual transfer feasibility (`availableTransferTime - requiredTransferTime`) using Indian Railway station transfer profiles, platform-change penalties, passenger safety buffers, delay trends, and data freshness.
- **Transparent Confidence & Plain-English Reasoning:** Explains *why* a connection is `LOW`, `MODERATE`, `HIGH`, or `CRITICAL` risk and never claims 100% certainty.
- **Intelligent Deduplicated Alert Engine (`backend/src/services/alertEngine.ts`):** Notifies only on meaningful risk escalations, recovery to safe, or newly reachable alternatives — backed by Amazon SNS and an In-App Notification Center with conditional-write deduplication.
- **Alternative Train Recommendations:** Surfaces reachable onward trains when risk becomes `HIGH` or `CRITICAL`, clearly distinguishing simulated demo data from verified railway feeds.
- **Interactive Demo Mode:** Built-in simulation controls (`On Time`, `+10m`, `+25m`, `+45m`, `Critical Delay`, `Connecting Train Delayed`, `Platform Change`, `Alternative Available`) so judges can experience the full product in under 3 minutes without external railway API keys.

---

## Architecture & AWS Services

- **Frontend:** React + Vite + TypeScript + Tailwind CSS + React Router + Lucide Icons
- **Backend:** Node.js + TypeScript + AWS Lambda + Amazon API Gateway (HTTP API)
- **Database:** Amazon DynamoDB (`PAY_PER_REQUEST` on-demand tables for Users, Journeys, Alerts)
- **Scheduled Monitoring:** Amazon EventBridge (`rate(5 minutes)`) triggering `fogm-monitor` Lambda
- **Notifications:** Amazon SNS + In-App Notification Center
- **Infrastructure as Code:** AWS SAM (`infrastructure/template.yaml`) with least-privilege IAM policies and AWS Budget alerts at $10, $25, $50, $75, and $90.

See [Architecture](docs/architecture.md), [Cost Estimation](docs/cost-estimation.md), [API Documentation](docs/api-documentation.md), and [Deployment Guide](docs/deployment.md).

---

## Local Setup & Demo Mode

```bash
# 1. Copy environment variables
cp .env.example .env

# 2. Install dependencies
npm install

# 3. Start both backend API (port 4000) and frontend (port 5173)
npm run dev
```

Open `http://localhost:5173` and click **Try Live Demo** (or **1-Click Demo Passenger Login**) to load the pre-seeded **Delhi → Haridwar → Dehradun** journey.

---

## Testing

```bash
# Run risk-engine & integration tests
npm test

# Typecheck both workspaces
npm run lint

# Build backend and frontend
npm run build
```

---

## Limitations & Future Improvements

- **Simulated Railway Telemetry in MVP:** Live Indian Railway (NTES/IRCTC) API access requires authorized partner credentials. Demo Mode clearly labels all simulated data (`isSimulated: true`) and uses a pluggable `ITrainDataProvider` interface for future live integration.
- **Station Transfer Times:** Major junctions (`NDLS`, `HW`, `CNB`, `HWH`, `MMCT`, `BRC`, `SBC`, `MAS`, etc.) have curated baseline transfer times; unknown stations fall back to a clearly marked estimate.
- **Future Enhancements:** Authorized NTES/IRCTC webhook adapter, crowd-sourced platform confirmation, and WhatsApp/push notification channels.

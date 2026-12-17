# FogM System Architecture

FogM is an event-driven, serverless Connection Feasibility Intelligence platform built for Indian Railway passengers.

## High-Level Data Flow

```mermaid
flowchart LR
  U["Passenger Browser (React + Vite + Tailwind)"] -->|HTTPS REST| APIGW["Amazon API Gateway (HTTP API)"]
  APIGW --> API["AWS Lambda: fogm-api"]
  API -->|Read/Write| DDB[("Amazon DynamoDB (Users, Journeys, Alerts)")]
  EB["Amazon EventBridge (rate: 5 min)"] --> MON["AWS Lambda: fogm-monitor"]
  MON -->|Active Journeys| DDB
  MON -->|Get Status| PROV["Train Data Provider Adapter (Demo / Future API)"]
  MON -->|Compute Margin| RISK["Connection Risk Engine"]
  MON -->|Deduplicated Alert| SNS["Amazon SNS Topic"]
  MON -->|Save State & Alerts| DDB
```

## Core Subsystems

1. **Connection Risk Intelligence Engine (`backend/src/risk-engine/`)**
   - Pure, deterministic TypeScript module with zero external runtime dependencies.
   - Computes `availableTransferMinutes = connectingPredictedDeparture - incomingPredictedArrival`.
   - Computes `requiredTransferMinutes = baseStationTransfer + platformChangePenalty + userBuffer + trendAdjustment`.
   - Classifies `remainingMarginMinutes` into `LOW`, `MODERATE`, `HIGH`, or `CRITICAL` and outputs a transparent confidence score (`20–92%`, never claiming `100%`).

2. **Train Data Provider Adapter (`backend/src/providers/`)**
   - `ITrainDataProvider` decouples railway telemetry from risk and alert logic.
   - `DemoTrainDataProvider` powers the hackathon demo with realistic Indian Railway corridors (`NDLS → HW → DDN`, `MMCT → BRC → ADI`, `HWH → CNB → NDLS`) and clearly marks all data as `isSimulated: true`.

3. **Intelligent Alert Engine (`backend/src/services/alertEngine.ts`)**
   - Fires only on meaningful transitions: risk escalation (`MODERATE`/`HIGH`/`CRITICAL`), recovery (`HIGH/CRITICAL → LOW`), or newly reachable alternatives.
   - Uses deterministic `eventKey` values (`<journeyId>:<connectionId>:<eventType>:<15mBucket>`) with DynamoDB `attribute_not_exists(eventKey)` conditional writes to prevent duplicate alerts.
   - Publishes to Amazon SNS when `SNS_TOPIC_ARN` is configured and the user opts in, while always populating the In-App Notification Center.

4. **Local Development vs AWS Mode**
   - `FOGM_MODE=demo` runs `FogmRouter` inside a lightweight local Express server (`backend/src/localServer.ts`) backed by `InMemoryDataStore`, allowing zero-cost local development and judging without AWS credentials.
   - `FOGM_MODE=aws` runs the exact same `FogmRouter` inside AWS Lambda (`apiHandler.ts`) backed by DynamoDB and Amazon SNS.

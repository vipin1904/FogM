# FogM — 3-Minute Hackathon Demo Script & Judge Explanation Guide

## 30-Second Elevator Pitch
> "Every winter in North India, dense fog delays trains by 30 to 90+ minutes. Passengers travelling on two connecting trains don't just want to know *how late* their train is—they want to know **whether they can still catch the next one**. **FogM** is your connection guardian: it evaluates actual transfer windows using station walking times and platform changes, sends deduplicated alerts only when risk meaningfully changes, and suggests reachable backup trains before it's too late—all on a cost-optimized AWS serverless architecture."

---

## 3-Minute Recorded Demo Video Script

### 0:00 – 0:30 | The Problem & Winter Impact
- **Show:** Landing Page (`http://localhost:5173` or your live URL).
- **Say:** "Hi, I built **FogM** for WeMakeDevs Winter Hacks 2026. In Indian winters, fog routinely delays connecting trains. Checking 'train is 35 minutes late' doesn't tell a passenger whether they'll actually miss their connection at Haridwar or Kanpur. FogM watches the *transfer window*, not just the delay."

### 0:30 – 1:10 | Simple, Beginner-Friendly Experience
- **Show:** Click **Try Demo** → Dashboard (`Hello, Passenger 👋`).
- **Say:** "The interface is built for everyday Indian Railway passengers—clear on mobile and easy to understand in 5 seconds. Instead of jargon, FogM uses friendly statuses like *Looking Good*, *Getting Tight*, *Connection at Risk*, and *Action Needed*. It clearly labels simulated demo data and shows when the trip was last updated."
- **Show:** Click a question in **Ask FogM** (*Will I catch my next train?*).

### 1:10 – 2:05 | Signature Connection Runway, What-If Simulator & Alerts
- **Show:** Click **Understand My Connection** (`Delhi → Haridwar → Dehradun`).
- **Say:** "Here is the vertical journey timeline and our **Connection Runway**, comparing the time you *actually have* with the time you *need to walk across platforms*."
- **Action:** Click **25 minutes late** → **45 minutes late** → **Connecting train delayed** → **Platform changed**.
- **Say:** "Watch the bar shrink, the **Before → After** status update, and **Helpful Alternative Trains** appear—always clearly marked as simulated demo data. And if we open **Notifications**, you'll see plain-English alerts explaining *What happened*, *Why it matters*, and *What you can do*—with zero duplicate spam thanks to deterministic `eventKey` deduplication."
- **Action:** Expand **See calculation & data confidence details** briefly to show the real math and bounded confidence score (never claiming 100%).

### 2:05 – 2:50 | Built on AWS (Event-Driven & Free-Tier Friendly)
- **Show:** `infrastructure/template.yaml` and `docs/architecture.md` (or your AWS Console if deployed).
- **Say:** "Under the hood, FogM uses a modular dual-mode architecture. Locally it runs on Express with an in-memory store at $0. On AWS, it deploys via **AWS SAM** to **API Gateway (HTTP API)**, two ARM64 **AWS Lambda** functions, **Amazon DynamoDB** On-Demand tables (using conditional writes for alert deduplication), **Amazon EventBridge** (`rate(5 minutes)` scheduled monitoring), and **Amazon SNS** for alerts—with 7-day CloudWatch log retention and AWS Budget alerts at $10–$90."

### 2:50 – 3:00 | Wrap-Up
- **Show:** GitHub repo (`https://github.com/vipin1904/FogM`) & live URL.
- **Say:** "FogM — *Travel with confidence. We'll watch your connection.* Thank you!"

---

## Likely Judge Questions & Honest Answers

1. **Is the railway data live?**
   - *Honest answer:* "No—live Indian Railway (NTES/IRCTC) APIs require authorized partner credentials. Demo Mode uses clearly labeled simulated data through a pluggable `ITrainDataProvider` interface so a verified API adapter can be plugged in later without changing any risk or alert logic."
2. **Does Ask FogM use a paid AI API?**
   - *Honest answer:* "No—it is 100% deterministic and powered directly by our real `calculateConnectionRisk` engine and journey data. That means zero hallucinated schedules and zero paid AI cost."
3. **How do you prevent alert spam?**
   - *Honest answer:* "Alerts fire only on meaningful risk transitions, recovery to safe, or newly reachable alternatives, using deterministic `eventKey` values and DynamoDB `attribute_not_exists(eventKey)` conditional writes."
4. **How much does AWS cost to run?**
   - *Honest answer:* "With Lambda's free tier, HTTP API Gateway, EventBridge scheduled rules, On-Demand DynamoDB, SNS with SMS disabled by default, and 7-day log retention, hackathon usage stays around **$0.00–$0.25/month**."

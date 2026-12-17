# FogM AWS Cost Estimation & Budget Guardrails

> **Important Notice:** AWS Budget alerts are **notification triggers only**, not hard spending caps. Always monitor your AWS Billing Console and run `sam delete` when the hackathon evaluation is complete.

## Target Budget: Well Under $100 AWS Credits (Estimated ~$0.00–$1.50/month for Hackathon MVP)

| AWS Service | Purpose | Expected Hackathon Usage | Pricing / Free-Tier Assumption | Estimated Monthly Cost |
| :--- | :--- | :--- | :--- | :--- |
| **AWS Lambda** (`arm64`, 256MB) | `fogm-api` & `fogm-monitor` (5-min EventBridge) | ~9,000 invocations/mo (EventBridge = 8,640/mo + API calls) | Always-free tier includes 1M requests & 400,000 GB-seconds/mo | **$0.00** (within free tier) |
| **Amazon API Gateway** (HTTP API) | HTTPS API routing | ~5,000–20,000 requests/mo | $1.00 per million requests (1M/mo free for first 12 months on new accounts) | **$0.00 – $0.02** |
| **Amazon DynamoDB** (On-Demand) | `Users`, `Journeys`, `Alerts` tables | < 50,000 reads/writes, < 50 MB storage | 25 GB storage free; on-demand ~$1.25/M writes, ~$0.25/M reads | **$0.00 – $0.10** |
| **Amazon EventBridge** | `rate(5 minutes)` scheduled rule | 8,640 rule invocations/mo | Scheduled rules invoking Lambda are free | **$0.00** |
| **Amazon SNS** | Meaningful connection risk alerts | < 500 publishes/mo (email/JSON) | First 1M publishes & 1,000 email deliveries free; SMS disabled by default | **$0.00** |
| **Amazon CloudWatch Logs** | Structured JSON logs | 7-day retention (`RetentionInDays: 7`) | 5 GB ingestion & 5 GB archive free | **$0.00** |
| **Frontend Static Hosting** | React + Vite static bundle | Free tier static host (e.g., GitHub Pages / Vercel / Cloudflare Pages) | Zero EC2/ALB cost | **$0.00** |

**Estimated Total Monthly Cost:** **< $0.25 / month** (leaving >99% of the $100 AWS credit untouched).

## Cost-Control Measures Enforced

1. **Zero always-running compute:** No EC2, ECS, EKS, RDS, or NAT Gateways.
2. **HTTP API over REST API:** ~70% cheaper per million requests than API Gateway REST API.
3. **ARM64 Lambda (`Graviton2`):** ~20% better price-performance than x86_64.
4. **7-day CloudWatch Log Retention:** Prevents indefinite log storage accumulation.
5. **No default SMS/paid notifications:** `snsEmailOrSmsEnabled` defaults to `false`; In-App Notification Center handles MVP alerts at $0.
6. **AWS Budgets configured in `template.yaml`:** Alerts at **$10, $25, $50, $75, and $90** when `AlertEmail` is provided.

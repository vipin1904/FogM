# FogM Deployment & Teardown Guide

## 1. Local Development (Zero AWS Cost)

```bash
cp .env.example .env
npm install
npm run dev
```

- Frontend runs on `http://localhost:5173`
- Backend API runs on `http://localhost:4000`

## 2. Deploying Backend to AWS (SAM)

Prerequisites: AWS CLI configured (`aws configure`) and AWS SAM CLI installed.

```bash
# 1. Build backend TypeScript
npm run build --workspace=backend

# 2. Validate & deploy SAM stack
cd infrastructure
sam build
sam deploy --guided \
  --stack-name fogm-dev \
  --capabilities CAPABILITY_IAM \
  --parameter-overrides \
    Environment=dev \
    JwtSecret="replace-with-32-char-random-secret" \
    AlertEmail="your-email@example.com"
```

Note the `ApiEndpoint` output from CloudFormation.

## 3. Deploying Frontend

Build the static frontend pointing to your deployed `ApiEndpoint`:

```bash
VITE_API_BASE_URL=https://<your-api-id>.execute-api.ap-south-1.amazonaws.com/dev npm run build --workspace=frontend
```

Host `frontend/dist/` on any free static host (Vercel, Netlify, Cloudflare Pages, or GitHub Pages).

## 4. Infrastructure Teardown (Cleanup)

To remove **all** AWS resources created by FogM and ensure $0 ongoing charges:

```bash
sam delete --stack-name fogm-dev --region ap-south-1
```

Verify in the AWS Console (CloudFormation, DynamoDB, Lambda, SNS, CloudWatch Logs) that no residual resources remain.

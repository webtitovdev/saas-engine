---
name: infrastructure-patterns
description: SaaS infrastructure, hosting, CI/CD, Docker, environments, monitoring, deployment patterns. Reference for deploy-guide, services-vendors-registry, and technical-architecture docs.
user-invocable: false
---

# Infrastructure Patterns

Reference for agents filling deploy-guide, services-vendors-registry, and technical-architecture (infrastructure section) documents.

## Hosting Decision Matrix

### By Stage

| Stage | Frontend | Backend/API | Database | Budget |
|---|---|---|---|---|
| MVP / Pre-revenue | Vercel | Vercel API Routes or Railway | Supabase or Neon (free tier) | $0-20/mo |
| Early traction | Vercel | Railway or Render | Managed PostgreSQL (Supabase, Neon, or Railway) | $20-100/mo |
| Growth ($10K+ MRR) | Vercel or AWS CloudFront | AWS ECS/Fargate or Fly.io | AWS RDS or Supabase Pro | $100-500/mo |
| Scale ($100K+ MRR) | Vercel Enterprise or CloudFront | AWS ECS/EKS or GCP Cloud Run | AWS RDS Multi-AZ | $500+/mo |

### Platform Comparison

| Platform | Best For | Strength | Weakness |
|---|---|---|---|
| Vercel | Next.js frontend + API routes | Zero-config deploy, edge CDN, fast | Limited backend, costly at scale |
| Railway | Full-stack, databases, prototypes | Simple, supports any Docker, cheap | Younger platform, fewer regions |
| Render | Web services + databases | Heroku-like simplicity, free tier | Slower builds, occasional downtime |
| Fly.io | Global low-latency apps | Edge computing, Docker-native | Steeper learning curve |
| AWS (ECS/RDS) | Production at scale | Full control, all services | Complex setup, slow to start |
| Supabase | Database + auth + storage | PostgreSQL + auth + realtime, free tier | Limited compute customization |

### Recommended Starter Stack
```
Frontend:     Vercel (Next.js)
Database:     Supabase (PostgreSQL + Auth + Storage)
Email:        Resend or Postmark
Payments:     Stripe
Monitoring:   Sentry (errors) + Vercel Analytics
DNS/CDN:      Cloudflare
CI/CD:        GitHub Actions
```

Total cost for MVP: $0-20/month.

## Environment Strategy

### Three Environments Minimum

```
development   — local developer machine
staging       — mirrors production, for QA and testing
production    — live customer-facing environment
```

Optional: `preview` — auto-deployed per pull request (Vercel does this automatically).

### Environment Variables

```
.env.local          — local dev (NEVER committed to git)
.env.staging        — staging values (or set in platform dashboard)
.env.production     — production values (set in platform dashboard ONLY)
```

Rules:
- NEVER commit secrets to git (use .gitignore for .env*)
- Use platform environment variable management (Vercel, Railway, AWS)
- CI/CD secrets in GitHub Secrets or equivalent
- Prefix public client-side vars: `NEXT_PUBLIC_` (Next.js convention)
- All other vars are server-only by default

### Environment Parity
- Staging should use same database engine, same services as production
- Use separate database instances per environment (never share prod DB)
- Feature flags for testing features in staging before production

## CI/CD Pipeline

### Recommended: GitHub Actions

```yaml
# .github/workflows/ci.yml
name: CI/CD

on:
  push:
    branches: [main]
  pull_request:
    branches: [main]

jobs:
  check:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: '20'
          cache: 'npm'
      - run: npm ci
      - run: npm run lint
      - run: npm run type-check
      - run: npm test

  deploy:
    needs: check
    if: github.ref == 'refs/heads/main'
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      # Deploy step depends on platform:
      # Vercel: auto-deploys from main (no action needed)
      # Railway: auto-deploys from main
      # AWS: use aws-actions/amazon-ecs-deploy-task-definition
```

### Pipeline Stages

```
1. Lint          — ESLint, Prettier check
2. Type Check    — TypeScript --noEmit
3. Test          — Unit tests (Vitest), integration tests
4. Build         — Next.js build
5. Deploy        — Auto-deploy to staging (PR) or production (main)
```

### Rules
- Every PR runs lint + type-check + tests
- Main branch auto-deploys to production (after checks pass)
- PR branches auto-deploy to preview/staging
- Never deploy manually to production — always through pipeline
- Database migrations run as part of deployment (before app starts)
- Rollback plan: revert to previous deployment (Vercel instant rollback)

## Docker (When Needed)

Use Docker when deploying to Railway, Fly.io, AWS ECS, or self-hosted.

### Standard Dockerfile for Next.js

```dockerfile
FROM node:20-alpine AS base

FROM base AS deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci

FROM base AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN npm run build

FROM base AS runner
WORKDIR /app
ENV NODE_ENV=production
COPY --from=builder /app/.next/standalone ./
COPY --from=builder /app/.next/static ./.next/static
COPY --from=builder /app/public ./public
EXPOSE 3000
CMD ["node", "server.js"]
```

Rules:
- Multi-stage build (deps → build → run) for small image size
- Use Alpine base for minimal image
- Copy only needed files to final stage
- Set NODE_ENV=production in runner stage
- Use `output: 'standalone'` in next.config.js for Docker

## Monitoring and Observability

### Minimum Monitoring Stack

| Layer | Tool | What It Catches |
|---|---|---|
| Error tracking | Sentry | Runtime errors, unhandled exceptions |
| Uptime monitoring | BetterUptime or Checkly | Is site reachable? Response time? |
| Analytics | Vercel Analytics or Plausible | Traffic, Core Web Vitals |
| Logging | Vercel Logs or Axiom or Logtail | Request logs, API errors |
| Database | Supabase dashboard or pganalyze | Slow queries, connection count |
| APM (growth stage) | Datadog or New Relic | Full request traces, bottlenecks |

### Key Metrics to Alert On

```
Response time   > 2s     → warning
Response time   > 5s     → critical
Error rate      > 1%     → warning
Error rate      > 5%     → critical
Uptime          < 99.9%  → critical
CPU usage       > 80%    → warning
Memory usage    > 85%    → warning
DB connections  > 80%    → warning
Disk usage      > 80%    → warning
```

### Logging Rules
- Structured JSON logs (not plaintext)
- Include: timestamp, level, message, request_id, tenant_id
- Log levels: debug (dev only), info, warn, error
- Never log secrets, passwords, tokens, or PII
- Retain logs: 30 days minimum, 90 days recommended

## DNS and SSL

- Use Cloudflare for DNS (free tier includes CDN, DDoS protection)
- SSL/TLS via platform (Vercel, Railway auto-provision)
- Or use Let's Encrypt with auto-renewal (Caddy does this automatically)
- Custom domains: configure in hosting platform + DNS CNAME
- Email DNS: set up SPF, DKIM, DMARC for transactional email deliverability

## Database Backups

- Managed databases (Supabase, AWS RDS): automatic daily backups
- Self-hosted: configure pg_dump cron job (daily at minimum)
- Test restore process at least once before launch
- Point-in-time recovery (PITR): enable for production database
- Keep backups for minimum 30 days
- Store backups in different region from primary database

## Scaling Checklist

Before you need to scale (do during growth stage):

```
□ CDN for static assets (Cloudflare, Vercel Edge)
□ Database connection pooling (PgBouncer, Supabase built-in)
□ Redis cache for hot data (session, feature flags, rate limits)
□ Background job queue (BullMQ, Inngest, or Trigger.dev)
□ Database read replicas (when read-heavy)
□ Horizontal auto-scaling (AWS ECS, Cloud Run, Fly.io)
□ Rate limiting on API (per user/tenant)
□ Image CDN (Cloudflare Images, Vercel Image Optimization)
□ Database indexing audit (EXPLAIN ANALYZE slow queries)
□ Load testing before major launches (k6 or Artillery)
```

## CI Error Patterns & Auto-fix Strategies

Reference for `/fix-ci` command and devops agent when diagnosing CI failures.

### Error Classification Table

| CI Step | Error Pattern | Category | Auto-fix Strategy |
|---------|--------------|----------|-------------------|
| `tsc --noEmit` | `error TS2345`, `Type 'X' is not assignable` | TYPE_ERROR | Read file at line, fix type annotation or add assertion |
| `tsc --noEmit` | `error TS2304: Cannot find name` | TYPE_ERROR | Add missing import or type declaration |
| `tsc --noEmit` | `error TS7006: Parameter implicitly has 'any'` | TYPE_ERROR | Add explicit type annotation |
| `eslint .` | `error  rule-name` | LINT_ERROR | `npx eslint --fix {file}`, then manual for remaining |
| `eslint .` | `no-unused-vars` | LINT_ERROR | Remove unused import or prefix with `_` |
| `eslint .` | `react-hooks/exhaustive-deps` | LINT_ERROR | Add dependency or add eslint-disable with justification |
| `vitest run` | `FAIL`, `AssertionError` | TEST_FAILURE | Read test + source, determine if test or source is wrong |
| `vitest run` | `Cannot find module` | TEST_FAILURE | Fix import path in test file |
| `next build` | `Module not found` | BUILD_ERROR | Fix import path or install missing package |
| `next build` | `You're importing a component that needs` | BUILD_ERROR | Add `'use client'` directive or move to server component |
| `next build` | `Dynamic server usage` | BUILD_ERROR | Add `export const dynamic = 'force-dynamic'` |
| `prisma validate` | `Error validating` | SCHEMA_ERROR | Fix schema.prisma syntax |
| `npm ci` | `ERESOLVE`, `peer dep` | DEP_ERROR | `rm package-lock.json && npm install` |
| `prettier --check` | `Code style issues` | FORMAT_ERROR | `npx prettier --write .` (always works) |
| `playwright test` | `Timeout`, `locator.click` | E2E_FAILURE | Increase timeout or update selector |

### Fix Priority Order

When CI log has multiple errors, fix in this order:
1. DEP_ERROR — can't build without dependencies
2. SCHEMA_ERROR — can't generate types without valid schema
3. TYPE_ERROR — most common, often cascading
4. BUILD_ERROR — may be caused by type errors (fix types first)
5. LINT_ERROR — often auto-fixable
6. FORMAT_ERROR — always auto-fixable
7. TEST_FAILURE — fix after source code is correct
8. E2E_FAILURE — fix last (depends on everything else)

### Verification Commands

After applying a fix, run the same CI step locally:
```bash
TYPE_ERROR:   npx tsc --noEmit
LINT_ERROR:   npm run lint
TEST_FAILURE: npm run test -- --run
BUILD_ERROR:  npm run build
SCHEMA_ERROR: npx prisma validate
DEP_ERROR:    npm ci
FORMAT_ERROR: npx prettier --check .
E2E_FAILURE:  npx playwright test {specific_file}
```

## Deployment CLI Reference

Reference for `/deploy` command. CLI commands per hosting provider.

### Vercel

```bash
# Install
npm i -g vercel

# Auth (first time)
vercel login

# Link to existing project
vercel link

# Deploy preview
vercel

# Deploy production
vercel --prod

# Set environment variables
vercel env add KEY production        # interactive
echo "value" | vercel env add KEY production  # non-interactive

# List deployments
vercel ls --limit 5

# View logs
vercel logs {deployment-url}

# Rollback
vercel rollback

# Domain management
vercel domains add example.com
vercel domains ls
```

### Railway

```bash
# Install
npm i -g @railway/cli

# Auth
railway login

# Link project
railway link

# Deploy
railway up

# Set variables
railway variables set KEY=VALUE

# Status
railway status

# Logs
railway logs

# Rollback
railway rollback

# Open dashboard
railway open
```

### Fly.io

```bash
# Install
curl -L https://fly.io/install.sh | sh

# Auth
fly auth login

# Create app (first time)
fly launch --no-deploy

# Deploy
fly deploy

# Set secrets
fly secrets set KEY=VALUE

# Status
fly status

# Logs
fly logs

# Releases
fly releases

# Scale
fly scale count 2
fly scale vm shared-cpu-1x

# Open app
fly open
```

### Pre-deploy Checklist (programmatic)

```bash
# Build passes
npm run build

# Types pass
npx tsc --noEmit

# Tests pass
npm run test -- --run

# Schema valid
npx prisma validate

# No pending migrations
npx prisma migrate status

# Health endpoint exists
test -f src/app/api/health/route.ts

# Env template exists
test -f .env.example

# Working tree clean
test -z "$(git status --porcelain)"
```

## Anti-Patterns

- Deploying to production manually (always use CI/CD)
- Sharing production database across environments
- Committing secrets to version control
- No monitoring until something breaks
- Over-engineering infrastructure before product-market fit
- Running Kubernetes for < 10 services (use managed PaaS instead)
- No backup testing — backups you've never restored are not backups
- Ignoring SSL/TLS certificates (auto-renew or they will expire)
- No rate limiting on public APIs
- Logging PII or credentials
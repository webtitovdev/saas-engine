---
description: Deploy the application to production or staging. Runs pre-flight checks, configures the platform, and executes deployment with health verification.
argument-hint: "[--check] [--status] [--provider vercel|railway|fly] [--env production|staging|preview]"
---

# /deploy $ARGUMENTS

## Pre-flight Checks

1. Read `.claude/state/project-state.json`.
2. Verify `steps.dev.status` is `"in_progress"` or `"completed"` (code must exist).
3. Read `docs/phase-6-architecture/deploy-guide.md` — deployment instructions.
4. Read `docs/phase-6-architecture/infrastructure-plan.md` — environments, provider choice.
5. Detect provider:
   - If `$ARGUMENTS` contains `--provider <name>` → use specified provider
   - Else check existing config: `vercel.json` → Vercel, `fly.toml` → Fly.io, `railway.json` → Railway
   - Else read `infrastructure-plan.md` for recommended provider
   - Else default to Vercel

6. Detect environment:
   - If `$ARGUMENTS` contains `--env <name>` → use specified (production/staging/preview)
   - Else default to `production`

## /deploy --check (Pre-deploy Verification)

Run all checks WITHOUT deploying. Show results as checklist:

```
[Deploy Check: {provider} → {environment}]

Build & Code:
  {ok|fail} Build passes (npm run build)
  {ok|fail} TypeScript compiles (npx tsc --noEmit)
  {ok|fail} Linter passes (npm run lint)
  {ok|fail} Tests pass (npm run test)
  {ok|fail} No console.log in production code
  {ok|fail} Git working tree is clean

Configuration:
  {ok|fail} .env.example exists with all variables documented
  {ok|fail} Environment variables match between .env.example and platform
  {ok|fail} Security headers configured (vercel.json / equivalent)
  {ok|fail} Health check endpoint exists (src/app/api/health/route.ts)

Database:
  {ok|fail} Prisma schema valid (npx prisma validate)
  {ok|fail} Migrations up to date (no pending migrations)

Infrastructure:
  {ok|fail} {provider} CLI installed
  {ok|fail} {provider} project linked
  {ok|fail} Domain configured (if production)

Result: {N}/{total} checks passed
{if all pass: "Ready to deploy. Run /deploy to proceed."}
{if failures: "Fix {N} issues before deploying. Critical: {list}"}
```

### Check Execution:

```bash
# Build & Code
npm run build                          # build check
npx tsc --noEmit                       # type check
npm run lint                           # lint check
npm run test -- --run                  # test check
grep -rn "console.log" src/ --include="*.ts" --include="*.tsx" | grep -v ".test." | grep -v "// debug"

# Configuration
test -f .env.example                   # env template exists
test -f src/app/api/health/route.ts    # health check exists

# Database
npx prisma validate                    # schema valid

# Infrastructure (Vercel)
which vercel || npx vercel --version   # CLI installed
test -f .vercel/project.json           # project linked
```

## /deploy --status

Show current deployment status without deploying:

### Vercel
```bash
npx vercel ls --limit 5
```
Show:
```
[Deploy Status: Vercel]

Recent deployments:
  1. {url}  production  {status}  {age}
  2. {url}  preview     {status}  {age}
  3. {url}  preview     {status}  {age}

Current production: {url}
Environment: {production|staging|preview}
```

### Railway
```bash
railway status
```

### Fly.io
```bash
fly status
```

## /deploy (Execute Deployment)

### Step 1: Run --check automatically

Run all pre-deploy checks. If any CRITICAL check fails (build, types, tests), block deployment:
```
Deploy blocked: {N} critical checks failed.
  - Build fails: {error}
  - Tests fail: {count} failures

Fix these issues first. Run /fix-ci to auto-fix, or fix manually.
```

Non-critical failures (console.log, clean tree) → warn but allow proceeding.

### Step 2: Confirm with user

```
[Deploy: {provider} → {environment}]

Provider: {Vercel|Railway|Fly.io}
Environment: {production|staging|preview}
Branch: {current git branch}
Commit: {short hash} — {commit message}

{N}/{total} checks passed (warnings: {M})

Deploy now? [Enter = yes / N = cancel]
```

### Step 3: Execute deployment

#### Vercel

```bash
# Ensure CLI is available
npx vercel --version || npm install -g vercel

# Link project if not linked
test -f .vercel/project.json || npx vercel link

# Set environment variables (if first deploy)
# Read .env.example, check which vars are missing on Vercel
# For each missing var, prompt user or read from .env.local

# Deploy
npx vercel --prod                     # production
npx vercel                            # preview/staging
```

#### Railway

```bash
# Ensure CLI is available
which railway || npm install -g @railway/cli

# Link project
railway link || railway init

# Set environment variables
# railway variables set KEY=VALUE

# Deploy
railway up
```

#### Fly.io

```bash
# Ensure CLI is available
which fly || curl -L https://fly.io/install.sh | sh

# Launch app (first time)
fly launch --no-deploy || true

# Set secrets
# fly secrets set KEY=VALUE

# Deploy
fly deploy
```

### Step 4: Health Check

After deployment completes:

```bash
# Wait for deployment to be live (max 60s)
# Then check health endpoint
curl -sf {deploy_url}/api/health
```

Parse response:
```json
{
  "status": "healthy",
  "checks": { "database": "ok" },
  "timestamp": "..."
}
```

**If healthy:**
```
[Deploy: SUCCESS]

URL: {deploy_url}
Provider: {provider}
Environment: {environment}
Health: healthy (database: ok)
Deploy time: {duration}

Next steps:
  - Verify critical flows manually (signup, login, payment)
  - Check Sentry for new errors
  - Run: /log changelog "Deployed {version} to {environment}"
```

**If unhealthy or unreachable:**
```
[Deploy: WARNING — Health check failed]

URL: {deploy_url}
Health: {status} or "unreachable"
Error: {error details}

Possible causes:
  1. Database connection — check DATABASE_URL env var on {provider}
  2. Missing env vars — compare .env.example with platform settings
  3. Migration pending — run: npx prisma migrate deploy

Actions:
  [R] Rollback to previous deployment
  [D] Debug — show deployment logs
  [I] Ignore — health check may take time to stabilize
```

**On [R] Rollback:**
- Vercel: `npx vercel rollback` or via dashboard
- Railway: `railway rollback`
- Fly.io: `fly releases` then `fly deploy --image {previous_image}`
- Show: "Rolled back to previous deployment."

**On [D] Debug:**
- Vercel: `npx vercel logs {deploy_url}`
- Railway: `railway logs`
- Fly.io: `fly logs`

### Step 5: Update state

After successful deploy:
1. Append to actions.log:
   ```
   [{timestamp}] [COMMAND] /deploy completed | provider: {provider} | env: {env} | url: {url}
   ```
2. If this is first production deploy and all dev tasks are done:
   - Suggest: "All tasks complete and deployed. Consider running /approve dev to mark development as complete."

## Environment Variables Management

When deploying for the first time, help set up env vars:

```
[Env Vars Setup: {provider}]

Reading .env.example for required variables...

Missing on {provider}:
  SUPABASE_SERVICE_ROLE_KEY  — Do you have this value? (paste or skip)
  STRIPE_SECRET_KEY          — Do you have this value? (paste or skip)
  STRIPE_WEBHOOK_SECRET      — Set after configuring webhook URL

Skipped variables will need to be set manually in {provider} dashboard.
```

For each provided value:
- Vercel: `npx vercel env add {KEY} {environment}` (pipe value)
- Railway: `railway variables set {KEY}={VALUE}`
- Fly.io: `fly secrets set {KEY}={VALUE}`

## Logging

```
[{timestamp}] [COMMAND] /deploy started | provider: {provider} | env: {env}
[{timestamp}] [DEPLOY] checks completed | passed: {N}/{total}
[{timestamp}] [DEPLOY] deployment started | provider: {provider}
[{timestamp}] [DEPLOY] deployment completed | url: {url} | health: {status}
[{timestamp}] [DEPLOY] rollback executed | reason: {reason}  (if rolled back)
```

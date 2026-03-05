---
description: Generate technical architecture, data model, API, deploy docs for phase 6.
---

# /build-architecture

## Pre-flight Checks

1. Read `.claude/state/project-state.json`.
2. Verify `current_step` is `"build-architecture"`.
3. Verify `steps.build-design.status` is `"approved"` or `"skipped"`.

## Mark Step In Progress

If `steps.build-architecture.status` is `"not_started"`:
1. Set `steps.build-architecture.status` = `"in_progress"`
2. Set `steps.build-architecture.started_at` = ISO timestamp
3. Log: `[{timestamp}] [STATE] step build-architecture: not_started → in_progress`

## Context Loading

Read: `prd.md`, `user-flows.md`, `pages-screens-map.md`, `pricing-business-rules.md`, `design-system.md`, `ui-ux-specs.md`. These provide the full picture of what needs to be built.

## Execution — Multi-Agent Delegation

This step uses FOUR agents in sequence because documents span different domains.
After each agent completes, show a progress update before launching the next.

### Step A: Tech Architect → technical-architecture + dev-conventions

Show: `[Step 1/4] Running tech-architect — stack decisions + dev conventions...`

```
Agent(subagent_type="tech-architect", prompt="""
Read ALL approved Phase 1-5 documents.

Build 2 documents:

1. `docs/phase-6-architecture/technical-architecture.md` (snapshot)
   → Stack decision (frontend, backend, database, hosting, auth, payments, email)
   → High-level architecture diagram (ASCII/mermaid)
   → Architecture patterns (monolith vs microservices, server components, API layer)
   → Third-party services and why
   → Reference the frontend-architecture and infrastructure-patterns skills

2. `docs/phase-6-architecture/dev-conventions.md` (frozen)
   → Naming conventions (files, components, variables, DB tables)
   → Git workflow (branch naming, commit format, PR process)
   → Code style (ESLint/Prettier config choices)
   → Testing strategy (unit/integration/e2e, coverage targets)
   → Environment setup (env vars, local dev, Docker)

Ask user 3-5 questions:
- Stack preference (Next.js+Supabase / Next.js+custom / other?)
- Hosting preference (Vercel / AWS / Railway / self-hosted?)
- Auth approach (NextAuth / Clerk / Supabase Auth / custom?)
- Payment processor (Stripe / LemonSqueezy / Paddle?)
""")
```

After Step A completes, show:
```
[Step 1/4 ✓] tech-architect completed — 2 docs (technical-architecture, dev-conventions)
```

### Step B: Frontend Developer → frontend-architecture

Show: `[Step 2/4] Running frontend-developer — frontend architecture...`

```
Agent(subagent_type="frontend-developer", prompt="""
Read: technical-architecture.md (just created), dev-conventions.md, prd.md,
pages-screens-map.md, user-flows.md, design-system.md, ui-ux-specs.md.

Build 1 document:

1. `docs/phase-6-architecture/frontend-architecture.md` (snapshot)
   → Folder structure: complete tree with explanations (App Router route groups,
     features/, components/ui/, components/layout/, components/common/, lib/, hooks/, etc.)
   → Component organization: which components go where (UI primitives vs feature vs route)
   → Server vs Client component strategy: which pages/components are Server, which are Client,
     where the 'use client' boundaries sit
   → State management: what tool for what state type (server state, client UI state,
     form state, URL state) — concrete decisions, not options list
   → Data fetching patterns: Server Component fetching, React Query for client,
     server actions for mutations — with code examples
   → Authentication flow on frontend: middleware.ts behavior, protected routes,
     session handling, redirect logic
   → Rendering strategy per route group: SSG for marketing, SSR for dashboard,
     ISR for blog/pricing — explicit per-page decisions
   → Performance rules: dynamic imports, image optimization, bundle splitting,
     font loading — concrete patterns to follow
   → Route map: every URL from pages-screens-map mapped to file path in src/app/
   → Reference the frontend-architecture skill

No questions needed — derive everything from technical-architecture and design documents.
""")
```

After Step B completes, show:
```
[Step 2/4 ✓] frontend-developer completed — 1 doc (frontend-architecture)
```

### Step C: Backend Developer → data-model + api-reference

Show: `[Step 3/4] Running backend-developer — data model + API reference...`

```
Agent(subagent_type="backend-developer", prompt="""
Read: technical-architecture.md (just created), prd.md, user-flows.md, pricing-business-rules.md.

Build 2 documents:

1. `docs/phase-6-architecture/data-model.md` (snapshot)
   → All database tables with columns, types, constraints
   → Multi-tenancy pattern (shared tables with tenant_id)
   → Relationships (FK diagram in text)
   → Indexes strategy
   → Reference the database-design skill

2. `docs/phase-6-architecture/api-reference.md` (snapshot)
   → All API endpoints: method, path, request/response schema, auth required
   → Organized by domain (auth, users, billing, core features)
   → Error response format
   → Rate limiting rules
   → Reference the api-design skill

No questions needed — all decisions come from approved docs and tech-architecture.
""")
```

After Step C completes, show:
```
[Step 3/4 ✓] backend-developer completed — 2 docs (data-model, api-reference)
```

### Step D: DevOps → remaining 5 documents

Show: `[Step 4/4] Running devops — deploy, infra, security docs...`

```
Agent(subagent_type="devops", prompt="""
Read: technical-architecture.md, frontend-architecture.md, data-model.md, api-reference.md, pricing-business-rules.md.

Build 5 documents:

1. `docs/phase-6-architecture/deploy-guide.md` (snapshot)
   → Step-by-step deploy process, environments (dev/staging/prod),
     CI/CD pipeline config, rollback procedure

2. `docs/phase-6-architecture/services-vendors-registry.md` (snapshot)
   → All third-party services: name, purpose, plan, cost, credentials location
   → Reference the infrastructure-patterns skill

3. `docs/phase-6-architecture/security-privacy-doc.md` (snapshot)
   → Auth implementation, authorization (RBAC), data encryption,
     GDPR compliance, security headers, dependency scanning
   → Reference the security-checklist skill

4. `docs/phase-6-architecture/database-migrations-log.md` (log)
   → Initial migration plan: tables in creation order,
     format for future entries: date, migration name, description, reversible?

5. `docs/phase-6-architecture/infrastructure-plan.md` (snapshot)
   → Environments, hosting, CI/CD pipeline, monitoring stack,
     scaling playbook, cost projection, DNS & domain config
   → Reference the infrastructure-patterns skill

No questions needed — derive everything from existing docs.
""")
```

## Post-Execution Validation

All 10 Phase 6 documents must exist with correct metablocks. Key checks:
- `technical-architecture.md` — has stack decision table
- `frontend-architecture.md` — has folder structure tree, has component organization, has route map
- `data-model.md` — has at least 5 tables defined
- `api-reference.md` — has endpoints organized by domain
- `deploy-guide.md` — has environment list
- `security-privacy-doc.md` — has auth + authorization sections

## State Update, Logging, Output

1. Set `steps.build-architecture.status` = `"completed"`, set `completed_at`.
2. Set document statuses to `"draft"`: `technical-architecture`, `frontend-architecture`, `data-model`, `api-reference`, `dev-conventions`, `deploy-guide`, `services-vendors-registry`, `database-migrations-log`, `security-privacy-doc`, `infrastructure-plan`.
3. Log:
   ```
   [{timestamp}] [STATE] step build-architecture: in_progress → completed
   [{timestamp}] [DOCUMENT] technical-architecture.md | status: empty → draft
   [{timestamp}] [DOCUMENT] frontend-architecture.md | status: empty → draft
   [{timestamp}] [DOCUMENT] data-model.md | status: empty → draft
   [{timestamp}] [DOCUMENT] api-reference.md | status: empty → draft
   [{timestamp}] [DOCUMENT] dev-conventions.md | status: empty → draft
   [{timestamp}] [DOCUMENT] deploy-guide.md | status: empty → draft
   [{timestamp}] [DOCUMENT] services-vendors-registry.md | status: empty → draft
   [{timestamp}] [DOCUMENT] database-migrations-log.md | status: empty → draft
   [{timestamp}] [DOCUMENT] security-privacy-doc.md | status: empty → draft
   [{timestamp}] [DOCUMENT] infrastructure-plan.md | status: empty → draft
   ```
4. Output: summary with document count + "Next: Run /review then /approve to proceed to development planning."
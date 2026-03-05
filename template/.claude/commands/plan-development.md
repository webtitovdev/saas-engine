---
description: Create atomic development task plan from all approved documentation. Generates ordered, dependency-aware task list organized into 6 development phases.
---

# /plan-development

## Pre-flight Checks

1. Read `.claude/state/project-state.json`.
2. Verify `current_step` is `"plan-development"`.
3. Verify `steps.build-architecture.status` is `"approved"` or `"skipped"`.
4. Verify ALL Phase 6 documents exist with status >= `"draft"`.

## Mark Step In Progress

If `steps.plan-development.status` is `"not_started"`:
1. Set `steps.plan-development.status` = `"in_progress"`
2. Set `steps.plan-development.started_at` = ISO timestamp
3. Log: `[{timestamp}] [STATE] step plan-development: not_started → in_progress`

## Context Loading

Read the key architecture documents that drive task decomposition:
1. `docs/phase-6-architecture/technical-architecture.md` — stack, patterns, auth strategy
2. `docs/phase-6-architecture/frontend-architecture.md` — folder structure, component patterns, route map, rendering strategy
3. `docs/phase-6-architecture/data-model.md` — tables, relationships, migrations order
4. `docs/phase-6-architecture/api-reference.md` — all endpoints to implement
5. `docs/phase-6-architecture/deploy-guide.md` — infra setup tasks
6. `docs/phase-6-architecture/infrastructure-plan.md` — CI/CD, monitoring, environments
7. `docs/phase-6-architecture/security-privacy-doc.md` — security requirements
8. `docs/phase-6-architecture/services-vendors-registry.md` — third-party services to set up

Also read for feature requirements:
9. `docs/phase-3-product/prd.md` — features and acceptance criteria
10. `docs/phase-3-product/user-flows.md` — flow implementation order
11. `docs/phase-3-product/pages-screens-map.md` — all screens to build
12. `docs/phase-5-design/design-system.md` — component library scope
13. `docs/phase-3-product/content-copy-doc.md` — copy for all screens (for content tasks)

## Development Phases

The plan is organized into 6 sequential phases. Each phase has a clear goal and deliverable:

```
Phase │ Name                │ Categories         │ Agent(s)               │ Done When
──────┼─────────────────────┼────────────────────┼────────────────────────┼────────────────────────────
  1   │ Setup & Infra       │ S-xxx, DP-xxx      │ devops, backend-developer    │ Dev server starts, CI runs
  2   │ Database            │ D-xxx              │ backend-developer            │ All migrations pass, seeds work
  3   │ Backend             │ B-xxx, A-xxx, I-xxx│ backend-developer            │ All endpoints work, auth done
  4   │ Frontend            │ F-xxx, FF-xxx      │ frontend-developer           │ All pages built, API connected
  5   │ Content & Polish    │ C-xxx              │ content-writer, frontend-developer │ Landing page, SEO, emails done
  6   │ Integration & Launch│ T-xxx, DP-xxx      │ all devs, devops             │ E2E tests pass, deployed to prod
```

## Execution — Three Agents Sequentially

Three agents handle dev planning. Each owns specific phases and writes to the same file.
After each agent completes, show a progress update before launching the next.

### Step A: DevOps → Phase 1 (Setup & Infra) + Phase 6 (Integration & Launch)

Show: `[Step 1/3] Running devops — setup, infrastructure, CI/CD, deploy tasks...`

```
Agent(subagent_type="devops", prompt="""
You are creating the INFRASTRUCTURE portion of a development plan — setup and deployment tasks.

Read ALL approved Phase 3-6 documents. Then generate:

`.claude/state/development-plan.md`

Structure:

```markdown
# Development Plan

Generated: {date}
Total tasks: (to be updated after all agents complete)

## Phase 1: Setup & Infrastructure

Goal: Project skeleton runs locally, CI/CD pipeline works, environments configured.
Done when: `npm run dev` starts, lint passes, CI pipeline runs on push.

| ID | Category | Task | Agent | Depends On | Status | AC |
|----|----------|------|-------|------------|--------|----|
| S-001 | setup | Initialize Next.js project with TypeScript | backend-developer | — | pending | package.json exists, dev server starts |
| S-002 | setup | Configure ESLint + Prettier per dev-conventions | backend-developer | S-001 | pending | `npm run lint` passes on empty project |
| S-003 | setup | Create .env.example with all required vars | devops | S-001 | pending | .env.example lists all vars from services-vendors-registry |
| S-004 | setup | Set up Prisma ORM + database connection | backend-developer | S-001 | pending | `npx prisma validate` passes |
| S-005 | setup | Create GitHub Actions CI pipeline | devops | S-001 | pending | CI runs lint, typecheck, test, build on PR |
| S-006 | setup | Configure Vercel project + environments | devops | S-001 | pending | Preview deploys work on PR |
| S-007 | setup | Set up Sentry error tracking | devops | S-001 | pending | Test error appears in Sentry dashboard |
| S-008 | setup | Set up PostHog analytics | devops | S-001 | pending | Page view events tracked |
| ... | ... | ... | ... | ... | ... | ... |
```

<!-- PHASE 2-5 TASKS BELOW — added by backend-developer and frontend-developer -->

```markdown
## Phase 6: Integration & Launch

Goal: All components work together, E2E tests pass, app deployed to production.
Done when: E2E tests pass in CI, production deployment succeeds, monitoring active.

| ID | Category | Task | Agent | Depends On | Status | AC |
|----|----------|------|-------|------------|--------|----|
| T-001 | testing | Set up Playwright for E2E tests | devops | S-001 | pending | Playwright config exists, example test runs |
| T-002 | testing | E2E: signup → onboarding → core action flow | frontend-developer | (all frontend tasks) | pending | Test passes headless |
| T-003 | testing | E2E: billing flow (subscribe, upgrade, cancel) | frontend-developer | (billing frontend tasks) | pending | Test passes with Stripe test mode |
| DP-001 | deploy | Production environment setup | devops | T-001 | pending | Production env vars configured |
| DP-002 | deploy | First production deployment | devops | DP-001 | pending | App accessible on production URL |
| DP-003 | deploy | Production launch checklist | devops | DP-002 | pending | All checklist items verified |
| ... | ... | ... | ... | ... | ... | ... |
```

YOU WRITE THESE CATEGORIES ONLY:
- SETUP (S-xxx): Project init, tooling, env vars, CI pipeline — agent: backend-developer / devops
- DEPLOY (DP-xxx): Hosting setup, env config, production deploy, monitoring — agent: devops
- TESTING infrastructure (T-xxx): E2E framework setup, test infrastructure — agent: devops / frontend-developer

You know the CI/CD pipeline, environment setup, and deployment process.
Leave placeholder comment for Phases 2-5: `<!-- PHASE 2-5 TASKS BELOW — added by backend-developer and frontend-developer -->`

No questions needed — derive everything from approved docs.
""")
```

After Step A completes, show:
```
[Step 1/3 done] devops — {N} tasks (Phase 1: Setup & Infra + Phase 6: Integration & Launch)
```

### Step B: Backend Developer → Phase 2 (Database) + Phase 3 (Backend)

Show: `[Step 2/3] Running backend-developer — database, API, auth, integration tasks...`

```
Agent(subagent_type="backend-developer", prompt="""
You are APPENDING the BACKEND portion to an existing development plan.

Read ALL approved Phase 3-6 documents AND the existing `.claude/state/development-plan.md` (created by devops in Step A).

Replace the placeholder comment with Phases 2 and 3. INSERT them between Phase 1 and Phase 6.

```markdown
## Phase 2: Database

Goal: All database tables exist with correct relationships, seed data works.
Done when: All migrations run successfully, FK constraints verified, seed data populates.

| ID | Category | Task | Agent | Depends On | Status | AC |
|----|----------|------|-------|------------|--------|----|
| D-001 | database | Create migration: users table | backend-developer | S-004 | pending | migration runs, table exists with all columns |
| D-002 | database | Create migration: {next table per FK order} | backend-developer | D-001 | pending | migration runs, FK constraints work |
| D-003 | database | Create seed data script | backend-developer | D-{last} | pending | `npm run seed` populates test data |
| D-004 | database | Set up RLS policies | backend-developer | D-{last} | pending | RLS prevents cross-tenant access |
| ... | ... | ... | ... | ... | ... | ... |

## Phase 3: Backend

Goal: All API endpoints work, auth flow complete, external integrations connected.
Done when: All endpoints return correct responses, auth middleware protects routes, Stripe/email work.

| ID | Category | Task | Agent | Depends On | Status | AC |
|----|----------|------|-------|------------|--------|----|
| A-001 | auth | Set up auth provider (Supabase Auth / NextAuth) | backend-developer | D-001 | pending | signup, login, logout work |
| A-002 | auth | Auth middleware + protected API routes | backend-developer | A-001 | pending | unauthenticated requests return 401 |
| A-003 | auth | Role-based access control | backend-developer | A-002 | pending | different roles see different data |
| B-001 | backend | {first domain} API routes | backend-developer | A-002, D-{relevant} | pending | CRUD operations work, validation passes |
| B-002 | backend | {second domain} API routes | backend-developer | B-001, D-{relevant} | pending | {AC} |
| I-001 | integration | Stripe integration (checkout, webhooks) | backend-developer | B-{billing} | pending | test payment completes, webhook processes |
| I-002 | integration | Email integration (Resend) | backend-developer | A-001 | pending | welcome email sends on signup |
| ... | ... | ... | ... | ... | ... | ... |
```

YOU WRITE THESE CATEGORIES ONLY:
- DATABASE (D-xxx): Migrations in FK dependency order (users → teams → subscriptions → ...) — agent: backend-developer
- AUTH (A-xxx): Auth provider setup, middleware, protected routes, roles — agent: backend-developer
- BACKEND-API (B-xxx): API routes in domain groups (auth → users → core-feature → billing) — agent: backend-developer
- INTEGRATION (I-xxx): Connect backend to Stripe, email, webhooks — agent: backend-developer

You know the migration order, API endpoint dependencies, and auth flow.
Reference Setup tasks (S-xxx) in dependencies where relevant.
Leave a placeholder for frontend tasks: `<!-- PHASE 4-5 TASKS BELOW — added by frontend-developer -->`

No questions needed — derive everything from approved docs.
""")
```

After Step B completes, show:
```
[Step 2/3 done] backend-developer — {N} tasks (Phase 2: Database + Phase 3: Backend)
```

### Step C: Frontend Developer → Phase 4 (Frontend) + Phase 5 (Content & Polish)

Show: `[Step 3/3] Running frontend-developer — frontend, content, polish tasks...`

```
Agent(subagent_type="frontend-developer", prompt="""
You are APPENDING the FRONTEND portion to an existing development plan.

Read ALL approved Phase 3-6 documents AND the existing `.claude/state/development-plan.md` (created by devops and backend-developer in Steps A-B).

Replace the placeholder comment with Phases 4 and 5. INSERT them between Phase 3 and Phase 6.

```markdown
## Phase 4: Frontend

Goal: All pages/screens built, connected to backend API, design system applied.
Done when: All pages from pages-screens-map render correctly, forms submit, data displays.

| ID | Category | Task | Agent | Depends On | Status | AC |
|----|----------|------|-------|------------|--------|----|
| F-001 | frontend | Set up design system components (Button, Input, Card, etc.) | frontend-developer | S-001 | pending | components render with correct styles |
| F-002 | frontend | Create app layout (sidebar/nav, header, content area) | frontend-developer | F-001 | pending | layout matches ui-ux-specs |
| F-003 | frontend | Auth pages (login, signup, forgot password) | frontend-developer | F-001, A-001 | pending | auth flow works end-to-end |
| F-004 | frontend | Dashboard page | frontend-developer | F-002, B-{relevant} | pending | displays user data from API |
| FF-001 | frontend-feature | {feature page 1} | frontend-developer | F-002, B-{relevant} | pending | {AC from user stories} |
| FF-002 | frontend-feature | {feature page 2} | frontend-developer | FF-001, B-{relevant} | pending | {AC} |
| ... | ... | ... | ... | ... | ... | ... |

## Phase 5: Content & Polish

Goal: Landing page complete, SEO configured, email templates work, microcopy in place.
Done when: Landing page looks complete, meta tags set, emails send correctly.

| ID | Category | Task | Agent | Depends On | Status | AC |
|----|----------|------|-------|------------|--------|----|
| C-001 | content | Build landing page (hero, features, pricing, FAQ) | frontend-developer | F-001 | pending | page matches landing-page-copy doc |
| C-002 | content | SEO: meta tags, sitemap.xml, robots.txt | frontend-developer | C-001 | pending | meta tags on all public pages |
| C-003 | content | Email templates (welcome, reset, invite) | content-writer | I-002 | pending | emails render correctly, links work |
| C-004 | content | Empty states and loading skeletons | frontend-developer | FF-{all} | pending | every page has loading + empty state |
| C-005 | content | Error boundary + 404 + 500 pages | frontend-developer | F-002 | pending | errors caught gracefully |
| ... | ... | ... | ... | ... | ... | ... |
```

YOU WRITE THESE CATEGORIES ONLY:
- FRONTEND-SHELL (F-xxx): Layout, navigation, routing, design system components — agent: frontend-developer
- FRONTEND-FEATURES (FF-xxx): Each page/screen from Pages Map — agent: frontend-developer
- CONTENT (C-xxx): SEO copy, email templates, landing page HTML, meta tags, empty states — agent: content-writer / frontend-developer

You know the component hierarchy, page dependencies, and design system scope.
Reference backend tasks by ID in Depends On (e.g., frontend pages depend on corresponding API endpoints).
Reference E2E test tasks (T-xxx from Phase 6) — update their Depends On to include relevant frontend tasks.

After appending, update the SUMMARY section at the top of the file with:
- Total task count
- Per-phase breakdown (Phase 1: N, Phase 2: N, ...)
- Per-agent breakdown (backend-developer: N, frontend-developer: N, devops: N, content-writer: N)

No questions needed — derive everything from approved docs.
""")
```

After Step C completes, show:
```
[Step 3/3 done] frontend-developer — {N} tasks (Phase 4: Frontend + Phase 5: Content & Polish)
```

## Post-Execution Validation

1. `.claude/state/development-plan.md` must exist.
2. Must contain 6 phase sections (Phase 1 through Phase 6) with goal and "done when" for each.
3. Each phase has a table with columns: ID, Category, Task, Agent, Depends On, Status, AC.
4. Must have at least 30 tasks total.
5. Every task must have a non-empty AC field.
6. No circular dependencies.
7. Phase 1 tasks must have no external dependencies (or depend only on other Phase 1 tasks).
8. Summary section has total count and per-phase/per-agent breakdown.

## State Update

1. Update `project-state.json`:
   - `steps.plan-development.status` = `"completed"`
   - `steps.plan-development.completed_at` = ISO timestamp
   - `documents.development-plan.status` = `"draft"`
2. Log: command start, agent completions, task count, state transition.

## Output to User

```
[Command: /plan-development]
[Status: done]

Development plan created: .claude/state/development-plan.md

Phase breakdown:
  Phase 1: Setup & Infra        {N} tasks    → Project runs, CI works
  Phase 2: Database              {N} tasks    → Tables, migrations, seeds
  Phase 3: Backend               {N} tasks    → API, auth, integrations
  Phase 4: Frontend              {N} tasks    → All pages, connected to API
  Phase 5: Content & Polish      {N} tasks    → Landing, SEO, emails
  Phase 6: Integration & Launch  {N} tasks    → E2E tests, production deploy
  ─────────────────────────────────────────
  Total:                         {N} tasks

Agent distribution:
  backend-developer:   {N} tasks
  frontend-developer:  {N} tasks
  devops:              {N} tasks
  content-writer:      {N} tasks

Next: Run /review then /approve. After that, run /dev to start building.
      Use /dev --phase setup to work phase by phase.
```

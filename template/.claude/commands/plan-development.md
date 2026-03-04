---
description: Create atomic development task plan from all approved documentation. Generates ordered, dependency-aware task list.
---

# /plan-development

## Pre-flight Checks

1. Read `.claude/state/project-state.json`.
2. Verify `current_step` is `"plan-development"`.
3. Verify `steps.build-architecture.status` is `"approved"`.
4. Verify ALL Phase 6 documents exist with status ≥ `"draft"`.

## Mark Step In Progress

If `steps.plan-development.status` is `"not_started"`:
1. Set `steps.plan-development.status` = `"in_progress"`
2. Set `steps.plan-development.started_at` = ISO timestamp
3. Log: `[{timestamp}] [STATE] step plan-development: not_started → in_progress`

## Context Loading

Read the 5 key architecture documents that drive task decomposition:
1. `docs/phase-6-architecture/technical-architecture.md` — stack, patterns, auth strategy
2. `docs/phase-6-architecture/frontend-architecture.md` — folder structure, component patterns, route map, rendering strategy
3. `docs/phase-6-architecture/data-model.md` — tables, relationships, migrations order
4. `docs/phase-6-architecture/api-reference.md` — all endpoints to implement
5. `docs/phase-6-architecture/deploy-guide.md` — infra setup tasks

Also read for feature requirements:
6. `docs/phase-3-product/prd.md` — features and acceptance criteria
7. `docs/phase-3-product/user-flows.md` — flow implementation order
8. `docs/phase-3-product/pages-screens-map.md` — all screens to build
9. `docs/phase-5-design/design-system.md` — component library scope
10. `docs/phase-3-product/content-copy-doc.md` — copy for all screens (for content tasks)

## Execution — Two Agents Sequentially

Two agents handle dev planning: backend-developer covers backend/infra tasks, frontend-developer covers frontend/content tasks. Both write to the same file.

### Step A: Backend Developer → Backend + Database + Auth + Integration + Deploy tasks

```
Agent(subagent_type="backend-developer", prompt="""
You are creating the BACKEND portion of a development plan — a flat, ordered list of atomic tasks.

Read ALL approved Phase 1-6 documents. Then generate the first part of:

`.claude/state/development-plan.md`

Structure:

```markdown
# Development Plan

Generated: {date}
Total tasks: {N}
Estimated phases: setup → database → backend API → auth → frontend shell → frontend features → content → integration → deploy

## Tasks

| ID | Category | Task | Agent | Depends On | Status | AC |
|----|----------|------|-------|------------|--------|----|
| S-001 | setup | Initialize Next.js project with TypeScript | backend-developer | — | pending | package.json exists, dev server starts |
| S-002 | setup | Configure ESLint + Prettier | backend-developer | S-001 | pending | lint passes on empty project |
| S-003 | setup | Set up environment variables (.env.example) | devops | S-001 | pending | .env.example has all required vars |
| D-001 | database | Create initial migration: users table | backend-developer | S-001 | pending | migration runs, table exists |
| D-002 | database | Create migration: {next table} | backend-developer | D-001 | pending | migration runs, FK constraints work |
| ... | ... | ... | ... | ... | ... | ... |
```

YOU WRITE THESE CATEGORIES ONLY:

```
SETUP (S-xxx): Project init, linting, env vars, Docker, CI stub — agent: backend-developer / devops
DATABASE (D-xxx): Migrations in dependency order (users → teams → subscriptions → ...) — agent: backend-developer
BACKEND-API (B-xxx): API routes in domain groups (auth → users → core-feature → billing) — agent: backend-developer
AUTH (A-xxx): Auth provider setup, middleware, protected routes, roles — agent: backend-developer
INTEGRATION (I-xxx): Connect backend to Stripe, email, webhooks — agent: backend-developer
DEPLOY (DP-xxx): Hosting setup, env config, first deploy, monitoring — agent: devops
```

You know the migration order, API endpoint dependencies, and auth flow.
Leave placeholder comment at the end: `<!-- FRONTEND TASKS BELOW — added by frontend-developer -->`

No questions needed — derive everything from approved docs.
""")
```

### Step B: Frontend Developer → Frontend Shell + Frontend Features + Content tasks

```
Agent(subagent_type="frontend-developer", prompt="""
You are APPENDING the FRONTEND portion to an existing development plan.

Read ALL approved Phase 1-6 documents AND the existing `.claude/state/development-plan.md` (created by backend-developer in Step A).

APPEND these categories to the existing file (replace the placeholder comment):

```
FRONTEND-SHELL (F-xxx): Layout, navigation, routing, design system components — agent: frontend-developer
FRONTEND-FEATURES (FF-xxx): Each page/screen from Pages Map — agent: frontend-developer
CONTENT (C-xxx): SEO copy, email templates, landing page HTML content, meta tags, microcopy — agent: content-writer
```

You know the component hierarchy, page dependencies, and design system scope.
Reference backend tasks by ID in Depends On (e.g., frontend pages depend on corresponding API endpoints).

After appending, update the summary section at the top with total task count and per-category/per-agent breakdown.

No questions needed — derive everything from approved docs.
""")
```

## Post-Execution Validation

1. `.claude/state/development-plan.md` must exist.
2. Must contain a table with columns: ID, Category, Task, Agent, Depends On, Status, AC.
3. Must have at least 30 tasks.
4. Every task must have a non-empty AC field.
5. No circular dependencies.
6. First task must have no dependencies.

## State Update

1. Update `project-state.json`:
   - `steps.plan-development.status` = `"completed"`
   - `steps.plan-development.completed_at` = ISO timestamp
   - `documents.development-plan.status` = `"draft"`
2. Log: command start, agent completion, task count, state transition.

## Output to User

```
[Command: /plan-development]
[Status: ✓ Complete]

Development plan created: .claude/state/development-plan.md

Summary:
  Setup:             {N} tasks
  Database:          {N} tasks
  Backend API:       {N} tasks
  Auth:              {N} tasks
  Frontend Shell:    {N} tasks
  Frontend Features: {N} tasks
  Integration:       {N} tasks
  Deploy:            {N} tasks
  ─────────────────────────
  Total:             {N} tasks

Agent distribution:
  backend-developer:  {N} tasks
  frontend-developer: {N} tasks
  devops:             {N} tasks

Next: Run /review then /approve. After that, run /dev to start building.
```
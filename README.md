# create-saas-project

Multi-agent framework that turns Claude Code into a team of 12 AI specialists. One `npx` command scaffolds 90+ files — agents, skills, commands, document templates, and a state machine. Then you type `/research-idea` and the pipeline takes you from raw idea to deployed product.

```bash
npx create-saas-project my-app
cd my-app
claude
> /research-idea "AI tool that helps freelancers track invoices"
```

## How it works

The project runs a strict 8-step pipeline. Each step produces documents, each document has typed dependencies, and the state machine enforces the order.

```
 ┌─ Phase 1-2 ─────────────────────────────────────────────────────────────┐
 │                                                                         │
 │  /research-idea         researcher agent searches the web               │
 │        ↓                4 raw research files → research/                │
 │  /review → /approve                                                     │
 │        ↓                                                                │
 │  /build-idea            product-architect fills 6 docs                  │
 │        ↓                idea-brief, competitors, IP, market,            │
 │  /review → /approve     customers, validation verdict                   │
 │                                                                         │
 ├─ Phase 3 ───────────────────────────────────────────────────────────────┤
 │                                                                         │
 │  /build-product         product-architect + content-writer              │
 │        ↓                PRD, user flows, pages map, copy, pricing       │
 │  /review → /approve     5 docs                                         │
 │                                                                         │
 ├─ Phase 4 ───────────────────────────────────────────────────────────────┤
 │                                                                         │
 │  /build-marketing       marketer + content-writer                       │
 │        ↓                strategy, landing page, content plan, ads       │
 │  /review → /approve     4 docs                                         │
 │                                                                         │
 ├─ Phase 5 ───────────────────────────────────────────────────────────────┤
 │                                                                         │
 │  /build-design          designer agent                                  │
 │        ↓                design system, UI/UX specs, decisions log       │
 │  /review → /approve     3 docs                                         │
 │                                                                         │
 ├─ Phase 6 ───────────────────────────────────────────────────────────────┤
 │                                                                         │
 │  /build-architecture    tech-architect → frontend-dev →                 │
 │        ↓                backend-dev → devops (4 agents sequential)      │
 │  /review → /approve     10 docs: stack, data model, API, deploy, etc.  │
 │                                                                         │
 ├─ Phase 7 ───────────────────────────────────────────────────────────────┤
 │                                                                         │
 │  /plan-development      devops + backend-dev + frontend-dev             │
 │        ↓                6-phase task plan with dependencies and AC      │
 │  /review → /approve                                                     │
 │                                                                         │
 ├─ Phase 8 ───────────────────────────────────────────────────────────────┤
 │                                                                         │
 │  /dev                   runs tasks one by one (interactive)             │
 │  /dev --phase setup     work phase by phase (recommended)               │
 │  /dev --auto            auto-mode: runs all tasks sequentially          │
 │  /dev --parallel        parallel-mode: up to 3 tasks simultaneously    │
 │                                                                         │
 └─────────────────────────────────────────────────────────────────────────┘
```

Between every step: `/review` (inspect each document, edit or regenerate) then `/approve` (lock documents, advance state machine). The system won't let you skip steps.

## Quick start

### Option A: Full pipeline (commercial SaaS)

```bash
npx create-saas-project my-saas
cd my-saas
claude
```

```
> /research-idea "Online invoice tracker for freelancers"
> /review → /approve
> /build-idea → /review → /approve
> /build-product → /review → /approve
> /build-marketing → /review → /approve
> /build-design → /review → /approve
> /build-architecture → /review → /approve
> /plan-development → /review → /approve
> /dev --phase setup → /dev --phase database → ...
```

### Option B: Quick start (solo/non-commercial)

Skip research, idea validation, and marketing — go straight to building:

```bash
npx create-saas-project my-tool
cd my-tool
claude
```

```
> /quick-start "Task manager with time tracking and invoicing"
> /review → /approve
> /build-design → /review → /approve
> /build-architecture → /review → /approve
> /plan-development → /review → /approve
> /dev --phase setup → /dev --phase database → ...
```

### Check status anytime

```bash
node status.js
```

```
  ◆ my-saas — SaaS Engine
  ─────────────────────────────────────────

  ○ research-idea        not_started
  ✗ build-idea           locked
  ✗ build-product        locked
  ✗ build-marketing      locked
  ✗ build-design         locked
  ✗ build-architecture   locked
  ✗ plan-development     locked
  ✗ dev                  locked

  Documents: 0 approved / 0 draft / 44 empty / 44 total

  Next: claude → /research-idea
```

## Full pipeline reference

### Step 1: `/research-idea`

**Agent:** researcher
**Input:** Your idea description (2-5 sentences)
**Output:** 4 research files in `research/`

| File | Content |
|------|---------|
| `competitors-raw.md` | 5-10 competitors: features, pricing, ratings, weaknesses, ad spend |
| `market-raw.md` | TAM/SAM/SOM (top-down + bottom-up), Google Trends, funding, demand signals |
| `audience-raw.md` | Pain points scored by frequency/intensity, 2-3 personas, 20+ language bank quotes |
| `pricing-raw.md` | Full tier breakdown per competitor, pricing model analysis, category median price |

The researcher uses web search extensively. Every claim has a source. Numbers beat adjectives.

### Step 2: `/build-idea`

**Agent:** product-architect
**Prerequisite:** research-idea approved
**Output:** 6 documents (phases 1-2)

Before generating, the agent asks 4-6 closed questions (A/B/C format) based on research data: target segment, positioning, differentiator, geography, team size, revenue goal.

| Document | Type | What it captures |
|----------|------|-----------------|
| `idea-brief.md` | frozen | One-sentence pitch, problem, target user, UVP, revenue model, success criteria |
| `competitor-analysis.md` | snapshot | Feature matrix, scoring table, positioning map, opportunity gaps |
| `ip-registry.md` | log | Product name options, domains, social handles, trademarks |
| `market-research.md` | snapshot | TAM/SAM/SOM with formulas, growth trends, demand signals |
| `customer-research.md` | snapshot | 2-3 personas, pain points with real quotes, WTP signals |
| `validation-verdict.md` | frozen | GO/NO-GO scorecard (5 criteria, 1-5 each), final decision |

If the verdict is NO-GO, `/approve` will show a strong warning before proceeding.

### Step 3: `/build-product`

**Agents:** product-architect (structure) → content-writer (copy)
**Prerequisite:** build-idea approved
**Output:** 5 documents (phase 3)

Agent asks 4-6 questions: MVP feature split, free plan, trial rules, critical flows, integrations.

| Document | Type | What it captures |
|----------|------|-----------------|
| `prd.md` | snapshot | Features (MVP vs Later), priority matrix, user stories with AC, NFRs |
| `user-flows.md` | snapshot | Step-by-step flows: registration, onboarding, core action, billing, settings |
| `pages-screens-map.md` | snapshot | Every screen: name, URL, purpose, key elements, connected flows |
| `pricing-business-rules.md` | snapshot | Tiers, features per tier, trial rules, quotas, billing cycles |
| `content-copy-doc.md` | snapshot | Copy per screen, microcopy, email templates, SEO meta tags, tone of voice |

### Step 4: `/build-marketing`

**Agents:** marketer (strategy + research) → content-writer (all copy)
**Prerequisite:** build-product approved
**Output:** 4 documents (phase 4)

The marketer does additional web research on competitor marketing channels before writing strategy. Asks 3-5 questions: budget, preferred channels, launch strategy, content capacity.

| Document | Type | What it captures |
|----------|------|-----------------|
| `marketing-strategy.md` | snapshot | Positioning, messaging pillars (3), channel strategy, budget, 90-day plan |
| `landing-page-copy.md` | snapshot | Full landing page: hero, problem, solution, features, pricing, FAQ, CTAs |
| `content-plan.md` | snapshot | 30-day calendar, content pillars, 20+ SEO keywords, 30+ topic ideas |
| `ad-creatives-brief.md` | snapshot | Ad copy variants per platform, target audiences, A/B hypotheses |

### Step 5: `/build-design`

**Agent:** designer
**Prerequisite:** build-marketing approved
**Output:** 3 documents (phase 5)

First analyzes competitor visual design patterns from competitor-analysis.md, then asks 3-4 questions: visual style (with competitor-informed options), primary color palette, font preference, dashboard layout.

| Document | Type | What it captures |
|----------|------|-----------------|
| `design-system.md` | snapshot | Tokens: colors, typography (1.25 Major Third), spacing (4px grid), shadows, breakpoints, components + **Visual Recipes** (concrete patterns for hero, dashboard, auth, stat cards, tables, pricing) |
| `ui-ux-specs.md` | snapshot | Per-screen layouts, component usage, responsive behavior, states (loading/error/empty), **visual polish notes** per screen |
| `design-decisions-log.md` | log | Competitor visual insights + design decisions with rationale and alternatives |

### Step 6: `/build-architecture`

**Agents:** tech-architect → frontend-developer → backend-developer → devops
**Prerequisite:** build-design approved
**Output:** 10 documents (phase 6)

Tech-architect asks 3-5 questions: stack preference, hosting, auth, payments. Remaining agents derive everything from approved docs.

| Document | Type | Agent |
|----------|------|-------|
| `technical-architecture.md` | snapshot | tech-architect |
| `dev-conventions.md` | frozen | tech-architect |
| `frontend-architecture.md` | snapshot | frontend-developer |
| `data-model.md` | snapshot | backend-developer |
| `api-reference.md` | snapshot | backend-developer |
| `deploy-guide.md` | snapshot | devops |
| `services-vendors-registry.md` | snapshot | devops |
| `security-privacy-doc.md` | snapshot | devops |
| `infrastructure-plan.md` | snapshot | devops |
| `database-migrations-log.md` | log | devops |

### Step 7: `/plan-development`

**Agents:** devops → backend-developer → frontend-developer (3 agents sequential)
**Prerequisite:** build-architecture approved
**Output:** `.claude/state/development-plan.md`

Generates a 6-phase task plan with dependencies and acceptance criteria. Typically 30-80 tasks.

| Phase | Name | Agent(s) | What you get |
|-------|------|----------|-------------|
| 1 | Setup & Infrastructure | devops, backend-dev | Project runs, CI/CD works |
| 2 | Database | backend-dev | Tables, migrations, seeds |
| 3 | Backend | backend-dev | API, auth, integrations |
| 4 | Frontend | frontend-dev | All pages, connected to API |
| 5 | Content & Polish | content-writer, frontend-dev | Landing, SEO, emails |
| 6 | Integration & Launch | all devs, devops | E2E tests, production deploy |

### Step 8: `/dev`

**Agents:** backend-developer, frontend-developer, devops, content-writer, test-writer, code-reviewer
**Prerequisite:** plan-development approved
**Modes:**
- `/dev` — one task at a time (interactive)
- `/dev --auto` — all tasks sequentially (hands-off)
- `/dev --parallel` — up to 3 tasks simultaneously
- `/dev --phase setup` — work phase by phase (setup → database → backend → frontend → content → launch)
- `/dev --no-tests` — skip automatic test generation
- `/dev --review` — run code review on every task (not just security-critical)

For each task:
1. Shows task details and acceptance criteria
2. Delegates to the assigned agent with full project context
3. Agent writes code in `src/`
4. Validates: lint, type check, tests, AC mapping
5. **Test generation**: test-writer creates unit/integration/e2e tests for the implemented code
6. **Code review**: code-reviewer checks security/quality (auto for auth/billing tasks, manual via `--review`)
7. Marks task as done, picks next

Progress shows both overall and per-phase completion. Run `/dev B-003` for a specific task.

## Control commands

These commands work at any point in the pipeline:

### `/review [step-name | doc-name]`

Presents documents one by one. For each: full content + actions:
- **[A] Approve** — mark as reviewed
- **[E] Edit** — describe changes, agent applies them
- **[R] Regenerate** — discard and rebuild from scratch
- **[S] Skip** — move to next
- **[Q] Quit** — stop review

### `/approve [step-name]`

Locks all documents in the step (sets status to `approved`), advances `current_step` to the next in the chain. If documents weren't reviewed, warns and asks for confirmation.

### `/update <document-name>`

Updates a specific document after it was approved. Respects document types:
- **frozen** — warns about cascade impact, requires confirmation
- **snapshot** — delegates to owner agent, applies changes
- **log** — appends new entry at the TOP (newest first)
- **tracker** — adds/updates rows, never deletes

After updating, sets downstream approved documents to `needs_update` and shows cascade warning.

### `/log <type> <message>`

Adds entries to log documents. Types: `changelog`, `migration`, `experiment`, `decision`, `issue`. Each type has a structured template. Entries always go at the top (newest first).

### `/add-feature <description>`

Creates a feature entry in `new-feature-prd.md` with user stories, screens affected, data model changes, API changes, and implementation tasks. Spec only — does not update other docs or create tasks.

### `/feature <description>`

Full feature development cycle (post-pipeline). Runs a mini-pipeline:
1. **Spec** — product-architect creates feature spec with user stories and AC
2. **Impact analysis** — determines which docs need updating (data-model, api-reference, pages-map, etc.)
3. **Doc updates** — delegates to owner agents to update affected documents
4. **Task generation** — appends feature tasks (FT-xxx) to development plan

After `/feature`, run `/dev` to execute the new tasks.

### `/maintain`

Audits all documents for staleness, consistency, and gaps. Runs security scan, dependency check, performance check. Generates a maintenance report.

### `/status`

Shows pipeline progress, document counts, dev task progress. Read-only — does not modify state. Also available as `node status.js` from the terminal.

### `/reset <step-name> [--keep-docs]`

Resets a step and all downstream steps back to `not_started`. Without `--keep-docs`, documents are cleared to `empty`. With `--keep-docs`, documents are set to `draft` (content preserved). Requires confirmation.

### `/pivot [new idea description]`

Archives current research and idea documents to `research/archive/`, resets from `build-idea` onward, saves a new idea description. Raw research data in `research/` is preserved.

### `/export [--brief | --full | --pitch]`

Generates a summary of all filled documents. `--brief` (default): one-page overview. `--full`: all documents in one markdown file. `--pitch`: investor-ready summary with key metrics. Output goes to `exports/`.

### `/validate`

Checks project state integrity and auto-fixes unambiguous inconsistencies: document statuses vs files on disk, step ordering, current_step validity, mode consistency, orphaned `needs_update` statuses. Safe to run at any time — only fixes state, never modifies documents.

### `/upgrade`

Shows the current engine version and instructions for updating the framework. The actual update runs from the terminal via `npx create-saas-project@latest update`.

### `/review-code [--diff | --task B-003 | --full | file paths...]`

Reviews source code for security, quality, and architecture issues. Uses the code-reviewer agent to scan for OWASP vulnerabilities, type safety issues, missing error handling, convention violations, and performance problems. Each finding has a severity level: CRITICAL (must fix), WARNING (should fix), SUGGESTION (optional). Can auto-fix critical issues by delegating to the appropriate dev agent.

### `/fix-ci [error text | --last] [--commit] [--push]`

Auto-diagnoses and fixes CI/CD pipeline failures. Paste the error output or use `--last` to fetch the latest failed GitHub Actions run. Classifies the error (TypeScript, lint, test, build, schema, dependency, format), delegates the fix to the appropriate agent, verifies locally, and optionally commits + pushes. Handles multiple errors in priority order.

### `/deploy [--check | --status | --provider vercel|railway|fly | --env production|staging]`

Deploys the application to production or staging. `--check` runs pre-deploy verification without deploying (build, types, tests, env vars, health endpoint). `--status` shows current deployments. Default: runs checks, confirms with user, deploys via provider CLI, runs health check, reports result. Supports rollback if health check fails.

## State machine

### Step lifecycle

```
not_started ──→ in_progress ──→ completed ──→ approved
     ↑              ↑              │              │
     │              │              ↓              ↓
     │              └──────── (re-run)    (next step unlocked)
     │
     └──────── (/reset — cascades downstream)
```

Each build command sets `in_progress` at start, `completed` when done. `/approve` sets `approved` and advances `current_step`. `/reset` reverses any step back to `not_started`.

### Document lifecycle

```
empty ──→ draft ──→ reviewed ──→ approved ──→ needs_update ──→ draft
```

- `empty → draft` — agent fills the document
- `draft → reviewed` — user runs `/review` and approves
- `reviewed → approved` — user runs `/approve`
- `approved → needs_update` — upstream dependency changed (cascade)
- `needs_update → draft` — agent re-reads upstream and patches

### Document types

| Type | Count | Behavior |
|------|-------|----------|
| **frozen** | 3 | Filled once. Changing triggers full cascade. (`idea-brief`, `validation-verdict`, `dev-conventions`) |
| **snapshot** | 27 | Current version. Updated when upstream changes via `/update`. |
| **log** | 6 | Append-only, newest first. Never edit past entries. (`changelog`, `experiments-log`, `design-decisions-log`, `database-migrations-log`, `ip-registry`, `known-issues`) |
| **tracker** | 3 | Living tables. Rows added/updated, never deleted. (`metrics-dashboard`, `financial-tracker`, `user-feedback-tracker`) |

### Dependency graph

39 documents form a DAG. When an upstream document changes, all downstream dependents are marked `needs_update`.

```
Phase 1-2: Idea + Validation
─────────────────────────────────────────────────
  idea-brief
    ├→ competitor-analysis
    ├→ market-research ←(idea-brief, competitor-analysis)
    ├→ customer-research ←(idea-brief, competitor-analysis)
    └→ validation-verdict ←(market-research, customer-research, competitor-analysis)

Phase 3: Product
─────────────────────────────────────────────────
  prd ←(validation-verdict, customer-research, competitor-analysis)
    ├→ user-flows
    │    └→ pages-screens-map ←(prd, user-flows)
    │         └→ content-copy-doc ←(prd, pages-screens-map)
    └→ pricing-business-rules ←(prd, market-research, competitor-analysis)

Phase 4: Marketing
─────────────────────────────────────────────────
  marketing-strategy ←(prd, customer-research, competitor-analysis)
    ├→ landing-page-copy ←(marketing-strategy, prd, content-copy-doc)
    ├→ content-plan ←(marketing-strategy, customer-research)
    └→ ad-creatives-brief ←(marketing-strategy, landing-page-copy, customer-research)

Phase 5: Design
─────────────────────────────────────────────────
  design-system ←(prd, pages-screens-map, landing-page-copy)
    └→ ui-ux-specs ←(design-system, pages-screens-map, user-flows, content-copy-doc)
  design-decisions-log (standalone)

Phase 6: Architecture
─────────────────────────────────────────────────
  technical-architecture ←(prd, user-flows, pages-screens-map, design-system)
    ├→ frontend-architecture ←(technical-architecture, pages-screens-map, design-system, ui-ux-specs)
    ├→ data-model ←(technical-architecture, prd, user-flows)
    │    ├→ api-reference ←(technical-architecture, data-model, user-flows)
    │    ├→ database-migrations-log ←(data-model)
    │    └→ security-privacy-doc ←(technical-architecture, data-model)
    ├→ dev-conventions ←(technical-architecture)
    ├→ services-vendors-registry ←(technical-architecture)
    │    ├→ deploy-guide ←(technical-architecture, services-vendors-registry)
    │    └→ infrastructure-plan ←(technical-architecture, services-vendors-registry)
    └→ ...

Phase 7-9: Post-launch (filled via /update, /log, /maintain, /add-feature)
─────────────────────────────────────────────────
  growth-playbook ←(marketing-strategy, prd)
  metrics-dashboard ←(growth-playbook, prd)
  financial-tracker ←(pricing-business-rules, services-vendors-registry)
  user-feedback-tracker ←(prd)
  experiments-log ←(growth-playbook)
  known-issues, changelog (standalone logs)
  user-facing-docs-faq ←(prd, user-flows, content-copy-doc, security-privacy-doc)
  roadmap ←(prd, user-feedback-tracker, metrics-dashboard)
  new-feature-prd ←(roadmap, user-feedback-tracker, prd)
  integrations-doc ←(technical-architecture, api-reference, roadmap)
```

## Project structure

```
my-app/
├── .claude/
│   ├── agents/                         # 12 AI agent system prompts
│   │   ├── researcher.md               #   web research, data collection
│   │   ├── product-architect.md        #   idea → PRD → product docs
│   │   ├── content-writer.md           #   copy, microcopy, emails
│   │   ├── marketer.md                 #   strategy, channels, ads
│   │   ├── designer.md                 #   design system, UI/UX specs
│   │   ├── tech-architect.md           #   stack, architecture decisions
│   │   ├── backend-developer.md        #   data model, API, server
│   │   ├── frontend-developer.md       #   components, pages, client
│   │   ├── devops.md                   #   deploy, infra, CI/CD
│   │   ├── maintainer.md              #   doc updates, changelog
│   │   ├── test-writer.md             #   auto-generates tests after /dev tasks
│   │   └── code-reviewer.md           #   security/quality code review
│   ├── commands/                       # 25 slash commands
│   │   ├── research-idea.md            #   → researcher
│   │   ├── build-idea.md              #   → product-architect
│   │   ├── build-product.md           #   → product-architect + content-writer
│   │   ├── build-marketing.md         #   → marketer + content-writer
│   │   ├── build-design.md            #   → designer
│   │   ├── build-architecture.md      #   → tech/frontend/backend/devops
│   │   ├── plan-development.md        #   → devops + backend + frontend
│   │   ├── dev.md                     #   → task-specific agent
│   │   ├── quick-start.md            #   → solo mode (skip research/marketing)
│   │   ├── feature.md                #   → full feature cycle (post-pipeline)
│   │   ├── review.md                  #   document review loop
│   │   ├── approve.md                 #   lock step, advance state
│   │   ├── update.md                  #   update approved docs
│   │   ├── add-feature.md            #   add feature post-launch
│   │   ├── log.md                     #   append to log docs
│   │   ├── maintain.md               #   audit all docs
│   │   ├── status.md                 #   show project progress
│   │   ├── reset.md                  #   reset step + downstream
│   │   ├── pivot.md                  #   archive + change direction
│   │   ├── export.md                 #   export project summary
│   │   ├── validate.md              #   state integrity check + auto-fix
│   │   ├── upgrade.md               #   check engine version, update instructions
│   │   ├── review-code.md          #   code review for security/quality
│   │   ├── fix-ci.md               #   auto-diagnose and fix CI failures
│   │   └── deploy.md               #   deploy to production/staging
│   ├── skills/                        # 20 knowledge bases
│   │   ├── project-context/           #   state machine rules
│   │   ├── document-templates/        #   section structures for all docs
│   │   ├── document-lifecycle/        #   types, metablocks, transitions
│   │   ├── cascade-logic/             #   dependency graph, fill order
│   │   ├── question-strategy/         #   how agents ask questions
│   │   ├── web-research/              #   search methodology
│   │   ├── market-analysis/           #   TAM/SAM/SOM frameworks
│   │   ├── competitor-analysis/       #   SWOT, feature matrix
│   │   ├── pricing-patterns/          #   SaaS pricing models
│   │   ├── landing-page-patterns/     #   conversion patterns
│   │   ├── saas-marketing-channels/   #   channel selection
│   │   ├── design-system-patterns/    #   tokens, typography, components
│   │   ├── modern-saas-design/        #   visual quality, Tailwind recipes, competitor design
│   │   ├── user-flow-patterns/        #   standard SaaS flows
│   │   ├── frontend-architecture/     #   Next.js, App Router
│   │   ├── database-design/           #   PostgreSQL, RLS, migrations
│   │   ├── api-design/                #   REST, errors, pagination
│   │   ├── infrastructure-patterns/   #   hosting, CI/CD, Docker
│   │   ├── security-checklist/        #   OWASP, auth, encryption
│   │   └── testing-patterns/          #   test pyramid, Vitest, Playwright
│   ├── hooks.json                     # post-tool-use hooks (auto-log, format)
│   ├── mcp.json                       # MCP server configuration
│   └── state/
│       ├── project-state.json         # state machine (single source of truth)
│       └── logs/actions.log           # append-only action log
├── docs/                              # 39 document templates
│   ├── phase-1-idea/                  #   3 docs
│   ├── phase-2-validation/            #   3 docs
│   ├── phase-3-product/               #   5 docs
│   ├── phase-4-marketing/             #   4 docs
│   ├── phase-5-design/                #   3 docs
│   ├── phase-6-architecture/          #   10 docs
│   ├── phase-7-growth/                #   5 docs
│   ├── phase-8-support/               #   3 docs
│   └── phase-9-expansion/             #   3 docs
├── research/                          # raw web research data
│   └── archive/                       # archived pivot data
├── exports/                           # generated summaries (/export)
├── src/                               # source code (created during /dev)
├── CLAUDE.md                          # project context for Claude Code
└── status.js                          # terminal status dashboard (Node.js)
```

## 12 agents

Each agent is a detailed system prompt with role, skills to read, process, output format, failure modes, and coordination rules.

| Agent | Role | Phases | Documents owned |
|-------|------|--------|----------------|
| **researcher** | Web research: competitors, market, audience, pricing | 1 | research files (4) |
| **product-architect** | Idea → PRD → product decisions | 1-3, 7, 9 | idea-brief, competitor-analysis, ip-registry, market-research, customer-research, validation-verdict, prd, user-flows, pages-screens-map, pricing-business-rules, financial-tracker, user-feedback-tracker, roadmap, new-feature-prd |
| **content-writer** | All user-facing text: copy, emails, microcopy, SEO | 3-4, 8 | content-copy-doc, landing-page-copy, content-plan, ad-creatives-brief, user-facing-docs-faq |
| **marketer** | Strategy, positioning, channels, budget | 4, 7 | marketing-strategy, growth-playbook, metrics-dashboard, experiments-log |
| **designer** | Design system, UI/UX specifications | 5 | design-system, ui-ux-specs, design-decisions-log |
| **tech-architect** | Stack selection, architecture decisions | 6, 9 | technical-architecture, dev-conventions, integrations-doc |
| **backend-developer** | Data model, API, server logic, migrations | 6 | data-model, api-reference, database-migrations-log |
| **frontend-developer** | Components, pages, client architecture | 6 | frontend-architecture |
| **devops** | Deploy, infrastructure, CI/CD, security, deployment execution | 6 | deploy-guide, services-vendors-registry, security-privacy-doc, infrastructure-plan |
| **maintainer** | Document audits, changelog, known issues | 8 | known-issues, changelog |
| **test-writer** | Auto-generates unit/integration/e2e tests after /dev tasks | 8 | test files (co-located) |
| **code-reviewer** | Security/quality/architecture review of generated code | 8 | review reports (read-only) |

## 20 skills

Skills are reference knowledge bases loaded automatically by Claude Code via description matching. They contain patterns, checklists, frameworks, and concrete examples.

| Skill | Purpose |
|-------|---------|
| **project-context** | State machine rules, prerequisite checks, folder contract |
| **document-templates** | Section structures for all 39 documents |
| **document-lifecycle** | Metablock format, status transitions, versioning |
| **cascade-logic** | Full dependency graph, fill order, cascade update rules |
| **question-strategy** | How agents ask questions: max count, format, closed vs open |
| **web-research** | Search strategy, source evaluation, output format |
| **market-analysis** | TAM/SAM/SOM estimation (top-down + bottom-up) |
| **competitor-analysis** | Identification, feature matrix, SWOT, positioning map |
| **pricing-patterns** | Freemium, per-seat, usage-based, hybrid models |
| **landing-page-patterns** | Hero, social proof, FAQ, CTA formulas (PAS, AIDA, FAB) |
| **saas-marketing-channels** | Channel catalog, budget allocation by stage |
| **design-system-patterns** | Color system, typography (1.25 ratio), spacing (4px grid), shadows, components |
| **modern-saas-design** | Visual quality standards, competitor design analysis, Tailwind/shadcn recipes for premium UI |
| **user-flow-patterns** | Signup, onboarding, core loop, billing, settings |
| **frontend-architecture** | Next.js App Router, folder structure, SSR/SSG strategy |
| **database-design** | PostgreSQL schema, multi-tenancy, RLS, migrations, indexing |
| **api-design** | REST patterns, naming, errors, pagination, auth |
| **infrastructure-patterns** | Vercel + Supabase stack, npm CI/CD, Docker, monitoring |
| **security-checklist** | OWASP Top 10, auth, authorization, headers, secrets |
| **testing-patterns** | Test pyramid, Vitest, Playwright, API/component/e2e patterns |

## Typical full run

Here's what a complete run looks like from start to finish:

```bash
# 1. Create project
npx create-saas-project invoiceflow
cd invoiceflow
claude

# 2. Research (10-15 min, web searches)
> /research-idea "Invoice tracking tool for freelancers"
> /review
> /approve

# 3. Idea + Validation (5-10 min, 6-8 questions)
> /build-idea
> /review           # check each of 6 docs, edit if needed
> /approve

# 4. Product definition (5-10 min, 4-6 questions)
> /build-product
> /review           # check PRD, flows, screens, copy, pricing
> /approve

# 5. Marketing (5-10 min, 3-5 questions, web research)
> /build-marketing
> /review           # check strategy, landing page, content plan, ads
> /approve

# 6. Design (5-10 min, 3-4 questions)
> /build-design
> /review           # check design system, UI specs, decision log
> /approve

# 7. Architecture (10-15 min, 3-5 questions)
> /build-architecture
> /review           # check all 10 technical docs
> /approve

# 8. Dev planning (5-10 min, no questions)
> /plan-development
> /review           # check task list, dependencies, ACs
> /approve

# 9. Development (hours/days depending on scope)
> /dev --phase setup     # phase by phase (recommended)
> /dev --phase database
> /dev --phase backend
> /dev --phase frontend
> /dev --phase content
> /dev --phase launch
# or: /dev --auto for all tasks sequentially

# 10. Post-launch
> /status            # check overall progress
> /export --pitch    # generate investor summary
> /log changelog "v1.0 launched"
> /feature "Team collaboration"  # full feature cycle
> /maintain
> /update prd
```

## Updating existing projects

When a new version of `create-saas-project` is released, update your existing project:

```bash
cd my-app
npx create-saas-project@latest update
```

### What gets updated

| Category | Action | Examples |
|----------|--------|---------|
| **Framework files** | Replaced | agents, commands, skills, CLAUDE.md, status.js, hooks.json |
| **New doc templates** | Added (if missing) | Any new document templates added in the update |
| **Project state** | Migrated | New documents/fields/steps added, your data preserved |
| **.gitignore** | Merged | New entries appended, your entries preserved |

### What is NEVER touched

| Category | Examples |
|----------|---------|
| **Documentation** | Everything in `docs/` |
| **Research** | Everything in `research/` |
| **Source code** | Everything in `src/` |
| **Exports** | Everything in `exports/` |
| **Project state** | Step progress, document statuses, project name, timestamps |

### Preview before updating

```bash
npx create-saas-project@latest update --dry-run
```

Shows exactly what will change without modifying anything.

### Smart state migration

When the pipeline structure changes between versions, the update handles it automatically:

| Scenario | What happens |
|----------|-------------|
| **New step added, user already past it** | Auto-skipped (`skipped` status). Run `/reset <step>` to activate. |
| **New step added, user hasn't reached it** | Added as `not_started`, naturally locked behind prerequisites. |
| **New step added, user right at this position** | Added as `not_started`, becomes the next step to run. |
| **New document in already-approved step** | Added as `empty`, warning shown. Fill with `/update <doc>`. |
| **New document in step not yet started** | Added as `empty`, will be filled normally. |
| **`current_step` outdated after changes** | Recalculated based on new pipeline order. |

Version-specific migrations handle edge cases that generic logic can't cover.

### Backup and revert

A full backup is created automatically before each update in `.claude/backups/v{version}-{timestamp}/`. To revert, copy files back from the backup directory.

### Custom framework files

If you've modified agents, commands, or skills, those modifications will be overwritten. The backup contains your modified versions — merge changes manually after updating.

### Version tracking

Each project tracks its framework version in `project-state.json` under `engine_version`. Run `/upgrade` in Claude Code or check the field directly.

## Requirements

- [Claude Code](https://docs.anthropic.com/en/docs/claude-code) (CLI) — required
- Node.js 18+
- Git (for initial commit on scaffold)

## Customization

### Skip completed phases

If you already have research or a PRD, fill the corresponding docs manually, update `project-state.json` statuses, and run `/approve` for each completed step.

### Add an agent

Create `.claude/agents/my-agent.md`:

```markdown
---
name: my-agent
description: What this agent does
tools: Read, Write, Glob, Grep
model: opus
---

# My Agent

System prompt with role, skills to read, process, output format...
```

### Add a skill

Create `.claude/skills/my-skill/SKILL.md`:

```markdown
---
name: my-skill
description: What this skill contains
user-invocable: false
---

# My Skill

Reference content...
```

### Add a command

Create `.claude/commands/my-command.md`:

```markdown
---
description: What this command does
---

# /my-command

## Pre-flight Checks
1. Read project-state.json
2. Check prerequisites

## Execution
What to do, which agents to call

## State Update
Update state, log, output
```

## FAQ

**Do I need Claude Code?**
Yes. The framework is built specifically for Claude Code — agents, commands, and skills use its CLI interface.

**Must I go through all phases?**
No. Use `/quick-start` for solo projects (skips research, validation, marketing). Or fill docs manually, update `project-state.json`, and `/approve` to skip to where you need.

**How do I add features after the initial build?**
Use `/feature "description"` for a full cycle (spec → doc updates → tasks → dev). Or `/add-feature` for just a spec without automated follow-through.

**Can I use this for an existing project?**
Yes. Create the scaffold, move existing docs into `docs/`, update state, start from the current phase.

**How do I update to a new version of the framework?**
Run `npx create-saas-project@latest update` from your project directory. Your documentation, code, and state are preserved. See the [Updating existing projects](#updating-existing-projects) section for details.

**What does a full pipeline run cost?**
Depends on idea complexity. From `/research-idea` to `/plan-development`: roughly $3-10 in API costs. The `/dev` phase varies widely depending on the number of tasks.

**What tech stack does it default to?**
The skills reference Next.js + Supabase + Vercel + Stripe as the default starter stack, but the tech-architect agent asks your preference and adapts.

**What package manager?**
npm. All CI/CD, Docker, and infrastructure patterns use `npm ci` / `npm run`.

## License

MIT

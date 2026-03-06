# {{PROJECT_NAME}}

SaaS Engine project — AI-powered 8-step pipeline from idea to production.

## First thing to do

Always read `.claude/state/project-state.json` before any action. This is the single source of truth for what step we're on, what's done, and what's next.

Run `/status` to see a quick overview.

## Pipeline commands (strict order)

Each step must be completed and approved before the next one unlocks.

| Step | Command | What it does |
|------|---------|-------------|
| 1 | `/research-idea "description"` | Web research: competitors, market, audience |
| 2 | `/build-idea` | Idea brief, validation verdict, competitor/market/customer analysis |
| 3 | `/build-product` | PRD, user flows, pages map, pricing, content copy |
| 4 | `/build-marketing` | Marketing strategy, landing page, content plan, ad creatives |
| 5 | `/build-design` | Design system, UI/UX specs, design decisions |
| 6 | `/build-architecture` | Tech stack, data model, API, deploy, security (4 agents) |
| 7 | `/plan-development` | 6-phase task plan with dependencies and acceptance criteria (3 agents) |
| 8 | `/dev` | Execute tasks by phase (or `--auto` / `--parallel` / `--phase`) |

Between steps: `/review` (inspect documents) then `/approve` (lock and advance).

### Quick start (solo mode)

For solo/non-commercial projects — skip research, idea validation, and marketing:

```
/quick-start "description"  →  /build-design  →  /build-architecture  →  /plan-development  →  /dev
```

To switch to full pipeline later: `/reset research-idea`.

## Control commands

| Command | Purpose |
|---------|---------|
| `/status` | Show pipeline progress, document counts, dev progress (read-only) |
| `/review [step\|doc]` | Review documents: approve, edit, regenerate, skip |
| `/approve [step]` | Lock documents, advance to next step |
| `/update <doc>` | Update an approved document, triggers cascade warnings |
| `/log <type> <msg>` | Append to log documents (changelog, migration, experiment, etc.) |
| `/reset <step>` | Reset a step and all downstream steps back to not_started |
| `/pivot [new idea]` | Archive current work, reset idea phase, start new direction |
| `/export [--brief\|--full\|--pitch]` | Export project summary to exports/ directory |
| `/add-feature <desc>` | Add feature entry to new-feature-prd (spec only) |
| `/feature <desc>` | Full feature cycle: spec → update docs → plan tasks → ready for /dev |
| `/quick-start "desc"` | Solo mode: skip research/marketing, go straight to PRD |
| `/maintain` | Audit all documents for staleness, security, consistency |
| `/validate` | Check state integrity and auto-fix inconsistencies |
| `/upgrade` | Check engine version and show update instructions |
| `/review-code [--diff\|--task\|--full]` | Review source code for security, quality, architecture |
| `/fix-ci [error\|--last]` | Auto-diagnose and fix CI/CD failures |
| `/deploy [--check\|--status\|--provider]` | Deploy to production/staging with health checks |

## Updating the framework

To update agents, commands, skills, and other framework files to the latest version:

```bash
npx create-saas-project@latest update           # apply update
npx create-saas-project@latest update --dry-run  # preview changes
```

Your documentation (`docs/`), source code (`src/`), research data (`research/`), and project state are never touched. A backup is saved to `.claude/backups/` before each update. Run `/upgrade` for details.

## Rules

1. **Never skip steps** (unless in solo mode). The state machine enforces order. Check `current_step` before running any build command. In solo mode, skipped steps are treated as approved.
2. **Always check prerequisites.** Each command verifies that prior steps are approved.
3. **State is file-based.** `.claude/state/project-state.json` is the single source of truth. All state changes go through commands.
4. **Log everything.** Every action appends to `.claude/state/logs/actions.log`.
5. **Documents have types.** `frozen` = filled once; `snapshot` = can be updated; `log` = append-only; `tracker` = living table.
6. **Cascade updates.** When an upstream document changes, downstream dependents are marked `needs_update`.

## Development phases

Step 8 (dev) is organized into 6 phases. Use `/dev --phase <name>` to work phase by phase:

| Phase | Name | What you get when done |
|-------|------|----------------------|
| 1 | `setup` | Project runs locally, CI/CD pipeline works |
| 2 | `database` | All tables created, migrations pass, seeds work |
| 3 | `backend` | API endpoints work, auth complete, integrations connected |
| 4 | `frontend` | All pages built, connected to API, design system applied |
| 5 | `content` | Landing page, SEO, email templates, microcopy |
| 6 | `launch` | E2E tests pass, deployed to production |

## Project structure

```
.claude/
  agents/          12 AI agent system prompts (never modify at runtime)
  commands/        25 slash commands
  skills/          20 knowledge bases (loaded automatically by description matching)
  state/
    project-state.json   single source of truth
    logs/actions.log     append-only action log
    development-plan.md  task list (created in step 7)
  hooks.json       post-tool-use hooks (auto-log, auto-format)
  mcp.json         MCP server configuration
docs/              39 document templates organized by phase (1-9), plus 5 special tracked files (4 research + development-plan)
research/          raw web research data
exports/           generated summaries (created by /export)
src/               source code (populated during /dev)
```

## Agents

12 specialized agents. Each owns specific documents and has relevant skills loaded automatically.

| Agent | Key role |
|-------|---------|
| researcher | Web research, data collection |
| product-architect | Idea → PRD → product decisions |
| content-writer | All user-facing copy and content |
| marketer | Strategy, channels, growth |
| designer | Design system, UI/UX specs |
| tech-architect | Stack selection, architecture |
| backend-developer | Data model, API, server code |
| frontend-developer | Components, pages, client code |
| devops | Deploy, infra, CI/CD, security |
| maintainer | Doc audits, changelog, issues |
| test-writer | Auto-generates tests after /dev tasks |
| code-reviewer | Security/quality review of generated code |

## Skills

20 knowledge bases in `.claude/skills/`. They are loaded automatically based on description matching — no need to read them manually.

Key skills: project-context, document-templates, document-lifecycle, cascade-logic, question-strategy, web-research, market-analysis, competitor-analysis, pricing-patterns, landing-page-patterns, saas-marketing-channels, design-system-patterns, modern-saas-design, user-flow-patterns, frontend-architecture, database-design, api-design, infrastructure-patterns, security-checklist, testing-patterns.

---
name: project-context
description: How to read project state, check prerequisites, update state, and maintain context across agent invocations. Read this before any action.
user-invocable: false
---

# Project Context

Every agent and command MUST read this skill before doing anything.
The project uses a file-based state machine. The file system IS the state store.

## State File: `.claude/state/project-state.json`

```json
{
  "project_name": "MyApp",
  "mode": "full",                          // "full" (default) | "solo" (set by /quick-start)
  "current_step": "build-product",         // ← which command runs next
  "steps": {
    "research-idea": {
      "status": "approved",                // not_started | in_progress | completed | approved | skipped
      "started_at": "2025-01-15T10:00:00Z",
      "completed_at": "2025-01-15T11:30:00Z",
      "approved_at": "2025-01-15T12:00:00Z"
    }
  },
  "documents": {
    "idea-brief": {
      "status": "approved",                // empty | draft | reviewed | approved | needs_update
      "type": "frozen",                    // frozen | snapshot | log | tracker
      "path": "docs/phase-1-idea/idea-brief.md",
      "last_updated": "2025-01-15T11:30:00Z"
    }
  }
}
```

### Mode Field

- `"full"` (default) — standard 8-step pipeline with research, validation, and marketing.
- `"solo"` — set by `/quick-start`. Skips research, idea validation, and marketing. Pipeline: quick-start → build-design → build-architecture → plan-development → dev.

## State Machine: Step Lifecycle

```
not_started ──→ in_progress ──→ completed ──→ approved
     ▲              ▲              │              │
     │              │              ▼              ▼
     │              └──────── (re-run)    (next step unlocked)
     │
     └──────── (/reset — resets this step and all downstream)

skipped ──→ (treated as "approved" for prerequisite checks)
     │
     └──────── (/reset — reverts to not_started, removes solo mode)
```

Transitions:
- `not_started → in_progress`: when command starts executing
- `in_progress → completed`: when agent finishes all documents for this step
- `completed → approved`: when user runs `/approve` after `/review`
- `completed → in_progress`: when user re-runs the build command after edits
- `any → not_started`: when user runs `/reset` (cascades to all downstream steps)
- `not_started → skipped`: when `/quick-start` marks steps as skipped (solo mode only)

### Skipped Status

Steps with status `"skipped"` are treated as `"approved"` everywhere:
- Prerequisite checks: `"skipped"` passes the same as `"approved"`
- `/approve` advancement: skipped steps are jumped over when determining the next step
- `/status` display: shown with `⊘` icon instead of `✓`
- `/reset`: resetting a skipped step removes `mode: "solo"` from state and sets it to `not_started`

## State Machine: Document Lifecycle

```
empty ──→ draft ──→ reviewed ──→ approved
            │                       │
            ▼                       ▼
       needs_update           needs_update (upstream changed)
            │
            └──→ draft (re-filled)
```

Transitions:
- `empty → draft`: Agent fills the document for the first time
- `draft → reviewed`: User runs `/review` and approves the document
- `reviewed → approved`: User runs `/approve`
- `approved → needs_update`: Upstream dependency changed (cascade)
- `needs_update → draft`: Agent re-reads upstream and patches the doc

## Prerequisite Check (MANDATORY)

Before executing ANY command, run this check:

```
1. Read project-state.json
2. Find the command being run in steps
3. Check: is current_step == this command?
   NO → Tell user: "Current step is {current_step}. Run /{current_step} first."
4. Check: are all prerequisite steps "approved" or "skipped"?
   ("skipped" counts as "approved" — used in solo mode)
   NO → Tell user: "Step {step} is not approved yet. Run /review then /approve."
5. Check: do required input documents exist and have status ≥ "draft"?
   (In solo mode, skip this check for documents belonging to skipped steps)
   NO → Tell user: "Document {doc} is empty. Run /{previous_command} first."
6. All checks pass → proceed
```

## Phase Flow (strict order)

### Full Mode (default)

```
Step               │ Command            │ Agent(s)                          │ Prerequisite
───────────────────┼────────────────────┼───────────────────────────────────┼─────────────────
1. Research        │ /research-idea     │ researcher                        │ (none)
2. Idea + Valid.   │ /build-idea        │ product-architect                 │ research-idea ✓
3. Product         │ /build-product     │ product-architect → content-writer│ build-idea ✓
4. Marketing       │ /build-marketing   │ marketer → content-writer         │ build-product ✓
5. Design          │ /build-design      │ designer                          │ build-marketing ✓
6. Architecture    │ /build-architecture│ tech-architect → frontend-developer → backend-developer → devops │ build-design ✓
7. Dev Planning    │ /plan-development  │ devops → backend-developer → frontend-developer │ build-architecture ✓
8. Development     │ /dev               │ backend-developer, frontend-developer, content-writer, devops │ plan-development ✓
```

Between steps 2-7, user must run `/review` then `/approve` to advance.

### Solo Mode (via /quick-start)

For solo/non-commercial projects. Skips research, idea validation, and marketing.

```
Step               │ Command            │ Status in solo mode
───────────────────┼────────────────────┼─────────────────────
1. Research        │ /research-idea     │ skipped
2. Idea + Valid.   │ /build-idea        │ skipped
3. Product         │ /quick-start       │ filled directly from user description
4. Marketing       │ /build-marketing   │ skipped
5. Design          │ /build-design      │ normal (reads PRD, not landing-page-copy)
6. Architecture    │ /build-architecture│ normal
7. Dev Planning    │ /plan-development  │ normal
8. Development     │ /dev               │ normal
```

Pipeline: `/quick-start` → `/build-design` → `/build-architecture` → `/plan-development` → `/dev`
(with `/review` + `/approve` between each step as usual)

To switch from solo to full mode: `/reset research-idea` (removes solo mode, restores all skipped steps).

### Development Phases

Step 8 (Development) is organized into 6 phases for clarity:

```
Phase │ Name                │ Categories         │ Agent(s)                │ Deliverable
──────┼─────────────────────┼────────────────────┼─────────────────────────┼─────────────────────────────
  1   │ Setup & Infra       │ S-xxx, DP-xxx      │ devops, backend-developer│ Project runs, CI/CD works
  2   │ Database            │ D-xxx              │ backend-developer       │ Tables, migrations, seeds
  3   │ Backend             │ B-xxx, A-xxx, I-xxx│ backend-developer       │ API works, auth, integrations
  4   │ Frontend            │ F-xxx, FF-xxx      │ frontend-developer      │ All pages, connected to API
  5   │ Content & Polish    │ C-xxx              │ content-writer, frontend-developer│ Landing, SEO, emails, copy
  6   │ Integration & Launch│ T-xxx, DP-xxx      │ all devs, devops        │ E2E tests, production deploy
```

Tasks within each phase follow dependency order. `/dev --phase <name>` runs only tasks from a specific phase.

**Note**: Phases 7-9 are post-launch phases. Documents in these phases are not filled by the main build pipeline — they are living documents filled and maintained via `/update`, `/log`, `/feature`, and `/maintain` after launch.

## Additional Commands

These commands work alongside the pipeline:

| Command | Purpose | Modifies state? |
|---------|---------|-----------------|
| `/status` | Show pipeline progress and document counts | No |
| `/reset <step>` | Reset step and all downstream steps to `not_started` | Yes |
| `/pivot [idea]` | Archive current work, reset idea phase, new direction | Yes |
| `/export [format]` | Generate project summary (brief/full/pitch) to exports/ | No |
| `/update <doc>` | Update an approved document, cascade warnings | Yes |
| `/log <type> <msg>` | Append to log documents | Yes (document only) |
| `/add-feature <desc>` | Add feature to new-feature-prd | Yes (document only) |
| `/feature <desc>` | Full feature cycle: spec → update docs → plan tasks → dev | Yes |
| `/quick-start "desc"` | Solo mode: skip research/marketing, start from PRD | Yes |
| `/maintain` | Audit all documents for staleness and gaps | Depends |

## How to Update State After Work

```
1. Set step.status = "completed"
2. Set step.completed_at = ISO timestamp
3. For each document created/updated:
   - Set document.status = "draft"
   - Set document.last_updated = ISO timestamp
4. Do NOT advance current_step yet (that happens on /approve)
5. Append to actions.log:
   [TIMESTAMP] [STATE] step {step_name} completed | docs: {list} | agent: {agent_name}
```

## Folder Contract

```
Path                                    │ What                     │ Who writes
────────────────────────────────────────┼──────────────────────────┼──────────────
.claude/state/project-state.json        │ Single source of truth   │ Commands
.claude/state/logs/actions.log          │ Append-only action log   │ Everyone
.claude/state/development-plan.md       │ Dev task list            │ /plan-development, /dev
.claude/agents/{name}.md                │ Agent system prompts     │ Never modified at runtime
.claude/skills/{name}/SKILL.md          │ Reference knowledge      │ Never modified at runtime
.claude/commands/{name}.md              │ Slash command logic       │ Never modified at runtime
.claude/hooks.json                      │ Post-tool-use hooks      │ Never modified at runtime
.claude/mcp.json                        │ MCP server config        │ User configures manually
docs/phase-{N}-{name}/{doc}.md          │ Project documents        │ Agents (via commands)
research/*.md                           │ Raw research data        │ researcher agent
research/archive/                       │ Archived pivot data      │ /pivot command
exports/                                │ Generated summaries      │ /export command
src/                                    │ Source code               │ dev agents
```

Rules:
- `.claude/` is infrastructure. Agents read it, commands update state. Nobody modifies agents/skills/commands at runtime.
- `docs/` is the knowledge base. Agents fill it via commands. Documents have metablocks.
- `research/` is raw data. Researcher dumps web search results here. Other agents read it.
- `src/` is code. Only dev agents write here, only after plan-development step approved.

## Context Loading Pattern

When an agent starts work, it loads context in this order:

```
1. project-state.json          → what step are we on, what's done
2. Previous phase documents    → upstream context (idea-brief, prd, etc.)
3. Current phase documents     → what exists already (for updates/continuation)
4. Relevant skills             → domain knowledge for this task
5. Agent's own instructions    → role, rules, output format
```

This creates a "context funnel": broad project context → specific domain knowledge → task instructions.

## Error Handling

If an agent encounters an error:
1. Log to actions.log: `[TIMESTAMP] [ERROR] description | agent: {name} | step: {step}`
2. Do NOT change step status (leave as in_progress)
3. Tell user what went wrong and how to fix it
4. Never silently skip a failed step

If a document can't be filled (missing input):
1. Log the gap
2. Fill what you can, mark remaining sections with `<!-- TODO: needs {missing_input} -->`
3. Set document status to "draft" (not "approved")
4. Tell user which input is missing

## Anti-Patterns

```
❌ Skipping the pre-flight check — always read project-state.json first
❌ Running a command when prerequisites are not met — check step dependencies
❌ Changing step status out of order (e.g., not_started → completed, skipping in_progress)
❌ Modifying project-state.json manually instead of through commands
❌ Running build commands for a step that's already approved — use /update instead
❌ Ignoring actions.log — every state change and command invocation must be logged
```
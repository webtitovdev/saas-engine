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
  "current_step": "build-product",        // ← which command runs next
  "steps": {
    "research-idea": {
      "status": "approved",               // not_started | in_progress | completed | approved
      "started_at": "2025-01-15T10:00:00Z",
      "completed_at": "2025-01-15T11:30:00Z",
      "approved_at": "2025-01-15T12:00:00Z"
    }
  },
  "documents": {
    "idea-brief": {
      "status": "approved",               // empty | draft | reviewed | approved | needs_update
      "type": "frozen",                    // frozen | snapshot | log | tracker
      "path": "docs/phase-1-idea/idea-brief.md",
      "last_updated": "2025-01-15T11:30:00Z"
    }
  }
}
```

## State Machine: Step Lifecycle

```
not_started ──→ in_progress ──→ completed ──→ approved
                     ▲              │              │
                     │              ▼              ▼
                     └──────── (re-run)    (next step unlocked)
```

Transitions:
- `not_started → in_progress`: when command starts executing
- `in_progress → completed`: when agent finishes all documents for this step
- `completed → approved`: when user runs `/approve` after `/review`
- `completed → in_progress`: when user re-runs the build command after edits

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
4. Check: are all prerequisite steps "approved"?
   NO → Tell user: "Step {step} is not approved yet. Run /review then /approve."
5. Check: do required input documents exist and have status ≥ "draft"?
   NO → Tell user: "Document {doc} is empty. Run /{previous_command} first."
6. All checks pass → proceed
```

## Phase Flow (strict order)

```
Step               │ Command            │ Agent(s)                          │ Prerequisite
───────────────────┼────────────────────┼───────────────────────────────────┼─────────────────
1. Research        │ /research-idea     │ researcher                        │ (none)
2. Idea + Valid.   │ /build-idea        │ product-architect                 │ research-idea ✓
3. Product         │ /build-product     │ product-architect → content-writer│ build-idea ✓
4. Marketing       │ /build-marketing   │ marketer → content-writer         │ build-product ✓
5. Design          │ /build-design      │ designer                          │ build-marketing ✓
6. Architecture    │ /build-architecture│ tech-architect → frontend-developer → backend-developer → devops │ build-design ✓
7. Dev Planning    │ /plan-development  │ backend-developer → frontend-developer │ build-architecture ✓
8. Development     │ /dev               │ backend-developer, frontend-developer, content-writer, devops │ plan-development ✓
```

Between steps 2-7, user must run `/review` then `/approve` to advance.

**Note**: Phases 7-9 are post-launch phases. Documents in these phases are not filled by the main build pipeline — they are living documents filled and maintained via `/update`, `/log`, and `/maintain` after launch.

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
.claude/agents/{name}.md                │ Agent system prompts     │ Never modified at runtime
.claude/skills/{name}/SKILL.md          │ Reference knowledge      │ Never modified at runtime
.claude/commands/{name}.md              │ Slash command logic       │ Never modified at runtime
docs/phase-{N}-{name}/{doc}.md          │ Project documents        │ Agents (via commands)
research/*.md                           │ Raw research data        │ researcher agent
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
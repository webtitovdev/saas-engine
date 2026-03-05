---
description: Create a new feature PRD and add implementation tasks to the development plan.
argument-hint: "[feature name or description]"
---

# /add-feature $ARGUMENTS

## Pre-flight Checks

1. Read `.claude/state/project-state.json`.
2. Verify `steps.build-product.status` is `"approved"` (product documents must exist before adding features).
3. If `$ARGUMENTS` is empty — ask: "Describe the new feature in 1-2 sentences."

## Context Loading

Read existing product context:
1. `docs/phase-3-product/prd.md` — existing features, to avoid duplication
2. `docs/phase-3-product/user-flows.md` — existing flows, for integration points
3. `docs/phase-3-product/pages-screens-map.md` — existing screens
4. `docs/phase-6-architecture/technical-architecture.md` — if exists, for technical constraints
5. `docs/phase-6-architecture/data-model.md` — if exists, for schema planning

## Execution — Two-Phase Process

### Phase 1: Research (optional)

If the feature is complex or involves unknown territory, spawn researcher first:

```
Agent(subagent_type="researcher", prompt="""
Research this feature concept: {$ARGUMENTS}

Context: This is a new feature for an existing SaaS product. Research:
- How competitors implement similar features
- Best practices and common patterns
- Technical considerations and third-party services needed
- User expectations from reviews/forums

Save findings to: research/feature-{slug}.md
Be concise — this is supplementary research, not a full market analysis.
""")
```

### Phase 2: Feature PRD

```
Agent(subagent_type="product-architect", prompt="""
Create a new feature PRD.

Feature request: {$ARGUMENTS}

Read the existing approved product documents to understand current state.
{If research was done: Also read research/feature-{slug}.md}

Create: `docs/phase-9-expansion/new-feature-prd.md`

If this file already has previous features, APPEND a new section. Don't overwrite.

Structure for the new feature entry:

```markdown
## Feature: {Feature Name}

Added: {date}
Status: planned
Priority: {P1/P2/P3 — assess based on user value and effort}
Requested by: user

### Problem
What problem does this solve? Who has it?

### Proposed Solution
How should it work? Key behaviors and rules.

### User Stories
- As a {user}, I want {action} so that {benefit}
  - AC: {testable acceptance criteria}

### Screens Affected
- {List of existing screens that need changes}
- {New screens needed}

### Data Model Changes
- {New tables or columns needed}
- {Existing table modifications}

### API Changes
- {New endpoints}
- {Modified endpoints}

### Implementation Tasks
| ID | Task | Agent | Depends On | AC |
|----|------|-------|------------|-----|
| FT-{N}-001 | ... | ... | ... | ... |
| FT-{N}-002 | ... | ... | ... | ... |

### Effort Estimate
- Backend: {S/M/L}
- Frontend: {S/M/L}
- Total: {estimated tasks count}
```

Ask user 2-3 questions ONLY if critical details are ambiguous:
- Scope clarification (MVP of the feature vs full version)
- Priority relative to other work
- Any specific constraints or preferences

Generate the feature entry and propose implementation tasks.
""")
```

## Post-Execution

1. Check if `.claude/state/development-plan.md` exists:
   - If NOT exists: save tasks to the feature entry in new-feature-prd.md only. Tell user: "Development plan not yet created. Tasks will be added when you run /plan-development."
   - If exists and dev phase is active: Ask user: "Add {N} tasks to the development plan? (Y/N)". If yes: append the new tasks to the plan with status `"pending"`.

2. Update `project-state.json`:
   - Set `documents.new-feature-prd.status` = `"draft"` (or keep as `"draft"` if already set).

3. Log:
   ```
   [{timestamp}] [COMMAND] /add-feature started | feature: "{name}"
   [{timestamp}] [DOCUMENT] new-feature-prd.md | feature added: "{name}" | tasks: {N}
   [{timestamp}] [COMMAND] /add-feature completed
   ```

## Output to User

```
[Command: /add-feature]
[Status: ✓ Feature documented]

Feature: {name}
Priority: {P1/P2/P3}
Effort: {size}
Tasks: {N}

Added to: docs/phase-9-expansion/new-feature-prd.md
{If added to plan: Tasks appended to development-plan.md}

{If current_step == "dev": "To implement: run /dev — new tasks are at the bottom of the plan."}
{If current_step != "dev": "Feature documented. Tasks will be available when you reach the /dev step."}
```
---
description: "Full feature cycle: create feature spec, update affected docs, generate dev tasks, ready for /dev."
argument-hint: '"Feature description"'
---

# /feature $ARGUMENTS

Add a new feature to an existing project. Runs a mini-pipeline: feature spec → impact analysis → doc updates → task generation.

Unlike `/add-feature` (which only appends to new-feature-prd), `/feature` handles the full cycle including architecture updates and development task creation.

## Pre-flight Checks

1. Read `.claude/state/project-state.json`.
2. Verify the project is in development or post-development:
   - `steps.dev.status` must be `"in_progress"`, `"completed"`, or `"approved"`.
   - If not — stop: "Project hasn't reached development yet. Complete the main pipeline first."
3. If `$ARGUMENTS` is empty — stop: "Describe the feature. Example: `/feature \"Add team invitations with email notifications and role assignment\"`"

## Step 1: Feature Spec (product-architect)

Show: `[Feature 1/4] Creating feature specification...`

```
Agent(subagent_type="product-architect", prompt="""
You are creating a feature specification for an EXISTING project.

Feature request: {$ARGUMENTS}

Read the current project state:
- docs/phase-3-product/prd.md — existing features, user stories, MVP scope
- docs/phase-3-product/user-flows.md — existing flows
- docs/phase-3-product/pages-screens-map.md — existing screens
- docs/phase-6-architecture/data-model.md — current database schema
- docs/phase-6-architecture/api-reference.md — current API endpoints

BEFORE generating, ask user 3-5 closed questions:
- Confirm the feature scope (propose MVP version, ask to confirm)
- Priority: must-have for next release or nice-to-have?
- Any new user roles or permissions involved?
- Does this need new third-party integrations?

Then create or update `docs/phase-9-expansion/new-feature-prd.md`:

Append a new feature section (do NOT overwrite existing features):

```markdown
## Feature: {feature_name}

Added: {date}
Status: planned
Priority: {from user answer}

### Description
{1-2 paragraphs}

### User Stories
- As a [user], I want [action] so that [benefit]
  AC: {testable acceptance criteria}

### New/Modified Screens
- {screen name} — {new or modified} — {what changes}

### New/Modified API Endpoints
- {method} {path} — {description}

### Data Model Changes
- {table}.{column} — {add/modify/remove} — {type, constraints}

### Dependencies
- Depends on: {existing features or none}
- Blocks: {nothing or future features}
```

Be specific about what changes in the codebase. Every user story must have testable AC.
""")
```

Show: `[Feature 1/4 done] Feature spec created`

## Step 2: Impact Analysis

Show: `[Feature 2/4] Analyzing impact on existing documents...`

Read the feature spec just created. Based on the "New/Modified" sections, determine which documents need updating:

```
Impact analysis:
  Data model changes?     → update data-model.md, database-migrations-log.md
  New API endpoints?      → update api-reference.md
  New screens?            → update pages-screens-map.md, user-flows.md, ui-ux-specs.md
  New components?         → update frontend-architecture.md, design-system.md
  New integrations?       → update services-vendors-registry.md, infrastructure-plan.md
  Security implications?  → update security-privacy-doc.md
  Pricing changes?        → update pricing-business-rules.md
```

Show the user what will be updated:

```
[Feature 2/4] Impact analysis:
  Documents to update:
    ~ data-model.md              (2 new tables)
    ~ api-reference.md           (4 new endpoints)
    ~ pages-screens-map.md       (2 new screens)
    ~ frontend-architecture.md   (1 new route group)
  Documents unchanged:
    = design-system.md           (no new components)
    = security-privacy-doc.md    (no new security concerns)

  Proceed with updates? [Enter to continue]
```

Wait for user confirmation.

## Step 3: Update Affected Documents

Show: `[Feature 3/4] Updating affected documents...`

For each affected document, delegate to the owner agent (from cascade-logic Document Ownership table):

```
Agent(subagent_type="{owner_agent}", prompt="""
Update {document_path} to incorporate a new feature.

Feature spec: {read new-feature-prd.md, latest feature section}

Current document: {read the document}

Rules:
- ADD new content for the feature. Do NOT remove or rewrite existing content.
- For tables (data-model, api-reference): append new rows.
- For lists (pages-screens-map): append new entries.
- Mark the feature-related additions with a comment: <!-- Feature: {feature_name} -->
- Update the metablock: set status to "draft", update date.
- Keep all existing content intact.
""")
```

Run agents for affected documents sequentially (they may depend on each other — e.g., api-reference depends on data-model).

Recommended update order:
1. `data-model.md` (backend-developer)
2. `api-reference.md` (backend-developer)
3. `pages-screens-map.md` (product-architect)
4. `user-flows.md` (product-architect)
5. `frontend-architecture.md` (frontend-developer)
6. `ui-ux-specs.md` (designer)
7. Other affected docs

After each: log the update and show progress.

## Step 4: Generate Development Tasks

Show: `[Feature 4/4] Generating development tasks...`

```
Agent(subagent_type="backend-developer", prompt="""
Read the feature spec from docs/phase-9-expansion/new-feature-prd.md (latest feature section).
Read the updated documents: data-model.md, api-reference.md, pages-screens-map.md, frontend-architecture.md.
Read the existing development plan: .claude/state/development-plan.md.

APPEND a new section to the development plan:

```markdown
## Feature: {feature_name}

Added: {date}
Tasks: {N}

| ID | Category | Task | Agent | Depends On | Status | AC |
|----|----------|------|-------|------------|--------|----|
| FT-{N}-001 | database | Create migration: {table} | backend-developer | — | pending | migration runs |
| FT-{N}-002 | backend | {endpoint} API route | backend-developer | FT-{N}-001 | pending | {AC} |
| FT-{N}-003 | frontend | {screen} page | frontend-developer | FT-{N}-002 | pending | {AC} |
| ...
```

Rules:
- Feature task IDs use format: FT-{feature_number}-{sequence}. Check existing FT- tasks to determine the next feature number.
- Dependencies can reference both FT- tasks and original tasks (S-, D-, B-, F-, etc.).
- Follow the same phase structure: database → backend → frontend → testing.
- Each task must have testable acceptance criteria.
- Include an integration test task at the end: verify the complete feature flow.
""")
```

## State Update & Logging

1. Feature spec: set `documents.new-feature-prd.status = "draft"` (or keep if already draft).
2. Updated documents: set each to `"draft"` (they were approved, now updated).
3. Log cascade: mark downstream documents as `needs_update` per cascade-logic (but only if the cascade is meaningful — don't cascade for minor additions).
4. Log:
   ```
   [{timestamp}] [COMMAND] /feature started | description: "{first 80 chars}"
   [{timestamp}] [FEATURE] spec created | feature: {name}
   [{timestamp}] [FEATURE] impact: {N} documents affected
   [{timestamp}] [DOCUMENT] {doc} | status: approved → draft (feature update)
   ...
   [{timestamp}] [FEATURE] {N} development tasks generated | IDs: FT-{N}-001..FT-{N}-{M}
   [{timestamp}] [COMMAND] /feature completed
   ```

## Output to User

```
[Command: /feature]
[Feature: {feature_name}]

Feature spec:
  + new-feature-prd.md          — {N} user stories, {M} AC

Documents updated:
  ~ data-model.md               — {changes summary}
  ~ api-reference.md            — {changes summary}
  ~ pages-screens-map.md        — {changes summary}
  ~ frontend-architecture.md    — {changes summary}

Development tasks added: {N}
  FT-{N}-001: {task}
  FT-{N}-002: {task}
  ...

Next: Run /dev to start working on feature tasks.
      Or /dev FT-{N}-001 for a specific task.
```

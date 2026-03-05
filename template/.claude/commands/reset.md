---
description: Reset a step back to not_started. Optionally keep documents. Cascades to downstream steps.
argument-hint: "<step-name> [--keep-docs]"
---

# /reset $ARGUMENTS

## Pre-flight Checks

1. Read `.claude/state/project-state.json`.

2. Parse arguments:
   - `step_name`: required — the step to reset (e.g. `build-product`).
   - `--keep-docs`: optional flag — if present, set documents to `draft` instead of `empty`.

3. If `$ARGUMENTS` is empty — stop: "Specify which step to reset. Example: /reset build-product"

4. Validate `step_name` exists in `steps`. If not — stop: "Unknown step: {step_name}"

5. If the step is `not_started` — stop: "Step {step_name} is already not_started. Nothing to reset."

6. **Solo mode check**: If the step being reset has status `"skipped"` or if the step is `research-idea` or `build-idea` or `build-marketing`:
   - If `mode` is `"solo"` in project-state.json, warn:
     ```
     ⚠ This step was skipped (solo mode). Resetting it will switch to full pipeline mode.
     All skipped steps will be restored to not_started.
     Continue? (Y/N)
     ```
   - If confirmed: set `mode` = `"full"`, set ALL `"skipped"` steps to `"not_started"`.

## Cascade Analysis

Determine which downstream steps will also be reset:

```
Step chain: research-idea → build-idea → build-product → build-marketing
            → build-design → build-architecture → plan-development → dev
```

All steps AFTER `step_name` in the chain that have status != `not_started` will be cascade-reset.

Show the user what will happen:

```
⚠ Reset plan:
  ↻ build-product      completed → not_started   (5 documents → empty)
  ↻ build-marketing    approved  → not_started   (4 documents → empty)
  ↻ build-design       not_started               (no change)
  ↻ build-architecture not_started               (no change)
  ↻ plan-development   not_started               (no change)
  ↻ dev                not_started               (no change)

  Total: 2 steps reset, 9 documents affected.
  This action cannot be undone.

  Proceed? (Y/N)
```

Wait for user confirmation.

## Execution

For the target step and each downstream step that has status != `not_started`:

### Reset step state:
1. Set `steps.{step}.status` = `"not_started"`
2. Set `steps.{step}.started_at` = `null`
3. Set `steps.{step}.completed_at` = `null`
4. Set `steps.{step}.approved_at` = `null`

### Reset documents:
For each document belonging to the reset steps:

**If `--keep-docs` flag is present:**
- If document status is `approved` or `reviewed` → set to `"draft"`
- If document status is `draft` → keep as `"draft"`
- If document status is `empty` → keep as `"empty"`
- Do NOT delete file contents.

**If `--keep-docs` flag is NOT present:**
- Set document status to `"empty"`
- Set `last_updated` to `null`
- Do NOT delete the files themselves (they still contain the template structure).
- Overwrite file contents with the original template stub (read from the document template skill if available, or clear the content sections while keeping the metablock with `status: empty`).

### Update current_step:
Set `current_step` to `step_name` (the step being reset).

### Handle development plan (if resetting plan-development or dev):
If resetting `plan-development` or `dev`:
- If `.claude/state/development-plan.md` exists and `--keep-docs` is NOT set:
  - Reset all task statuses to `"pending"` in the plan.
- If `--keep-docs` is set:
  - Keep the plan as-is. Tasks already marked `"done"` stay done.

## Logging

```
[{timestamp}] [COMMAND] /reset started | target: {step_name} | keep_docs: {yes/no}
[{timestamp}] [STATE] step {step}: {old_status} → not_started (reset)
[{timestamp}] [DOCUMENT] {doc_name} | status: {old} → {new} (reset)
...
[{timestamp}] [STATE] current_step → {step_name}
[{timestamp}] [COMMAND] /reset completed | steps_affected: {N} | docs_affected: {N}
```

## Output to User

```
[Command: /reset]
[Target: {step_name}]

Reset complete:
  ↻ {step1}: {old_status} → not_started ({N} docs)
  ↻ {step2}: {old_status} → not_started ({N} docs)

  Steps reset: {N}
  Documents reset: {N}
  Current step: {step_name}

Next: Run /{step_name} to start this step again.
```

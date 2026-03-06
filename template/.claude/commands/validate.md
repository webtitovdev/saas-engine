---
description: Validate project state integrity and auto-fix inconsistencies between project-state.json, documents on disk, and step statuses.
---

# /validate

## Purpose

Detect and fix inconsistencies in the project state. Run this if:
- Pipeline seems stuck or behaves unexpectedly
- `project-state.json` was edited manually
- After recovering from a crash or interrupted command
- After a framework update

## Pre-flight

1. Read `.claude/state/project-state.json`.

## Validation Checks

Run all checks below. Collect issues, then present a summary.

### Check 1: Document file existence

For each document in `project-state.json.documents`:
- If status is NOT `"empty"` but the file at `path` doesn't exist or has no content beyond the metablock → **MISMATCH**. Fix: set status to `"empty"`.
- If status IS `"empty"` but the file exists AND has content beyond TODO markers → **MISMATCH**. Fix: set status to `"draft"`.

### Check 2: Step status vs document statuses

For each step, find its documents (by matching document paths to step phases using the PHASE_TO_STEP mapping from project-context skill).
- If step is `"approved"` but some documents are `"empty"` → **WARNING**. The step was approved with missing docs.
- If step is `"not_started"` but some documents have status `"draft"` or higher → **MISMATCH**. Fix: set step to `"in_progress"` or `"completed"` depending on whether all docs are filled.
- If step is `"completed"` but has no documents with status >= `"draft"` → **MISMATCH**. Fix: set step to `"in_progress"`.

### Check 3: current_step validity

- Verify `current_step` exists in the `steps` object.
- Verify `current_step` matches the expected position (first step that isn't approved/skipped).
- If mismatched → **FIX**: recalculate using the recalculate logic from project-context:
  1. First `in_progress` step → current
  2. First `completed` step → current
  3. First `not_started` step whose predecessor is approved/skipped → current
  4. Last step if all done

### Check 4: Mode consistency

- If `mode` is `"solo"`:
  - Steps `research-idea`, `build-idea`, `build-marketing` should be `"skipped"`.
  - If any are NOT skipped → **MISMATCH**. Fix: ask user which is correct.
- If `mode` is `"full"`:
  - No steps should have `"skipped"` status (unless auto-skipped by engine update — check `auto_skipped_by` field).
  - If steps are skipped without `auto_skipped_by` → **MISMATCH**. Ask user.

### Check 5: Orphaned needs_update

- Find documents with status `"needs_update"`.
- Check if their upstream (`depends_on`) documents were actually modified after them.
- If upstream was NOT modified (false alarm or stale state) → **FIX**: set to `"approved"` or `"draft"` based on what status the document had before.

### Check 6: Step ordering

- Verify no step is `"approved"` while a previous step in the chain is `"not_started"` (unless the not_started step is after the current step or is skipped).

### Check 7: Missing required fields

- `project_name` must exist and not be a template placeholder (`{{PROJECT_NAME}}`).
- `engine_version` must exist.
- `mode` must be `"full"` or `"solo"`.
- Each step must have `status`, `started_at`, `completed_at`, `approved_at` fields.

## Output

```
[Command: /validate]

State validation results:
  ✓ Document file existence     {N} checked, {N} mismatches
  ✓ Step ↔ document consistency {N} checked, {N} mismatches
  ✓ current_step validity       {ok/fixed}
  ✓ Mode consistency            {ok/mismatch}
  ✓ Orphaned needs_update       {N} found
  ✓ Step ordering               {ok/issues}
  ✓ Required fields             {ok/missing}

{If issues found:}
Auto-fixed:
  - {doc}: status empty → draft (file has content)
  - current_step: build-marketing → build-design (recalculated)

Requires attention:
  - {issue description} — {recommendation}

{If no issues:}
State is valid. No issues found.
```

## Logging

```
[{timestamp}] [COMMAND] /validate started
[{timestamp}] [VALIDATE] checks: 7 | issues: {N} | auto_fixed: {N}
[{timestamp}] [COMMAND] /validate completed
```

## Rules

- Auto-fix only when the correct state is unambiguous (e.g., file exists with content but status says empty).
- When ambiguous (e.g., step skipped but mode is full), ask the user.
- This command is safe to run at any time — it only fixes state, never modifies documents.
- Log all fixes to actions.log.

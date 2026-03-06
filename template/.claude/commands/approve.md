---
description: Approve current step and unlock the next one. Locks approved documents.
argument-hint: "[step-name]"
---

# /approve $ARGUMENTS

## Pre-flight Checks

1. Read `.claude/state/project-state.json`.

2. Determine which step to approve:

**If `$ARGUMENTS` is a step name** (e.g. `research-idea`):
- Approve that specific step.

**If `$ARGUMENTS` is empty**:
- Find the most recently completed step that is NOT yet approved.

3. Verify the step has `status = "completed"`. If not — stop: "Step {name} is not completed yet. Run /{step} first."

## Approval Logic

### Check Document Readiness

List all documents produced by this step. For each, check status in `project-state.json`:

- If ALL documents have status `"reviewed"` — proceed.
- If some documents have status `"draft"` (not reviewed) — warn: "{N} documents were not reviewed (still 'draft'). Approve without review? (Y/N)"
- If some documents have status `"empty"` — warn: "{N} documents are still empty. Approve anyway? (Y/N)"
- If some documents have status `"needs_update"` — warn: "⚠ {N} documents have stale content (upstream changed). Run /update {doc} to refresh before approving, or approve with stale content. Approve anyway? (Y/N)"
- The user can override and approve even with incomplete or stale docs.

### Validation Verdict Gate (build-idea step only)

If approving the `build-idea` step, read `docs/phase-2-validation/validation-verdict.md`:

- If the verdict is **GO** — proceed normally.
- If the verdict is **NO-GO** — show a strong warning:
  ```
  ⚠️  The validation verdict is NO-GO. This means research suggests the idea
  may not be viable. Approving will proceed to product definition anyway.

  Consider: revisit the idea, pivot, or research further before continuing.

  Approve despite NO-GO verdict? (Y/N)
  ```
- Log: `[{timestamp}] [GATE] validation-verdict: {GO/NO-GO} | user_override: {yes/no}`

### Lock Documents

For each document in this step:
1. Update document status to `"approved"` in `project-state.json`.
2. For `frozen` type documents: note in state that they are now immutable.
3. Update the document's metablock: set `status: "approved"`, update `updated` date.

### Advance State Machine

1. Set `steps.{current_step}.status` = `"approved"`.
2. Set `steps.{current_step}.approved_at` = ISO timestamp.
3. Determine the NEXT step from the workflow chain:
   ```
   research-idea → build-idea → build-product → build-marketing
   → build-design → build-architecture → plan-development → dev
   ```
   **Solo mode**: Skip over any steps with status `"skipped"`. For example, after approving `build-product` in solo mode, the next step is `build-design` (not `build-marketing`, which is skipped).
4. If current step is `dev` (last step in chain):
   - Set `steps.dev.status` = `"approved"`
   - Set `steps.dev.approved_at` = ISO timestamp
   - Do NOT change `current_step` — it stays as `"dev"`
   - Log: `[{timestamp}] [STATE] project development complete`
   - Output: "All development steps complete. Project is in post-launch mode. Use /log, /maintain, /add-feature for ongoing operations."
   - RETURN (skip steps 5-6 below)
5. Set `current_step` to the next step.
6. Set `steps.{next_step}.status` = `"not_started"` (if not already).

### Special Case: /approve on dev step

If approving the `dev` step (all development tasks done):
- Verify all tasks in `development-plan.md` have status `"done"` or `"skipped"`.
- If tasks remain — warn: "{N} tasks still pending. Approve anyway? (Y/N)"
- On approve: the project moves to post-development phase (growth/support).

## Logging

```
[{timestamp}] [COMMAND] /approve started | step: {step}
[{timestamp}] [DOCUMENT] {filename} | status: reviewed → approved | type: {type}
...
[{timestamp}] [STATE] step {step}: completed → approved
[{timestamp}] [STATE] current_step: {step} → {next_step}
[{timestamp}] [COMMAND] /approve completed | documents_locked: {N} | next_step: {next_step}
```

## Output to User

```
[Command: /approve]
[Step: {step_name} ✓ Approved]

Locked documents:
  🔒 docs/phase-{N}/{doc1}.md  (frozen — immutable)
  🔒 docs/phase-{N}/{doc2}.md  (snapshot — editable via /update)
  🔒 docs/phase-{N}/{doc3}.md  (tracker — living document)

State updated:
  {step_name}: completed → approved
  current_step → {next_step}

Next: Run /{next_step} to continue.
```
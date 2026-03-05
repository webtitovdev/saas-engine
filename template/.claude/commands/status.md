---
description: Show project progress — steps, documents, dev tasks. Read-only, does not modify state.
---

# /status

## Execution

1. Read `.claude/state/project-state.json`.

2. Display the pipeline status. For each step, show icon + status:

```
◆ {{PROJECT_NAME}} — SaaS Engine
─────────────────────────────────────────

  ✓ research-idea        approved        (2025-01-15)
  ✓ build-idea           approved        (2025-01-16)
  ● build-product        completed       — ready for /review
  ✗ build-marketing      locked
  ✗ build-design         locked
  ✗ build-architecture   locked
  ✗ plan-development     locked
  ✗ dev                  locked
```

Solo mode example:
```
◆ {{PROJECT_NAME}} — SaaS Engine (solo mode)
─────────────────────────────────────────

  ⊘ research-idea        skipped
  ⊘ build-idea           skipped
  ✓ build-product        approved        (2025-01-15)
  ⊘ build-marketing      skipped
  ● build-design         completed       — ready for /review
  ✗ build-architecture   locked
  ✗ plan-development     locked
  ✗ dev                  locked
```

Icons: ✓ = approved (green), ● = completed (yellow), ▸ = in_progress (cyan), ○ = not_started (white), ✗ = locked (gray), ⊘ = skipped (dim).

A step is "locked" if its status is `not_started` AND the previous non-skipped step in the chain is not `approved`.

3. Show document counts:

```
Documents: 9 approved / 5 draft / 25 empty / 39 total
```

Count documents by status from `project-state.json`. Include `needs_update` and `reviewed` counts if > 0.

4. If `steps.dev.status` is `in_progress` or `completed`, read `.claude/state/development-plan.md` and show dev progress:

```
Dev progress: ━━━━━━━━━━────────── 40% (16/40 tasks)
  Last completed: F-012 — Dashboard layout
  Next pending:   F-013 — Settings page
  Blocked:        2 tasks (waiting on B-008)

Dev phases:
  ✓ Setup & Infra        5/5   ━━━━━━━━━━ 100%
  ● Database             3/6   ━━━━━━──── 50%
  ✗ Backend              0/12  ────────── 0%
  ✗ Frontend             0/14  ────────── 0%
  ✗ Content & Polish     0/4   ────────── 0%
  ✗ Integration & Launch 0/5   ────────── 0%
```

Phase icons: ✓ = all tasks done, ● = some tasks done, ▸ = in progress, ✗ = not started.

5. Show the recommended next action:

```
Next: /review then /approve
```

Logic for "Next":
- If a step is `completed` → suggest `/review then /approve`
- If a step is `in_progress` → suggest `/{step} (in progress)`
- If a step is `not_started` and previous is `approved` → suggest `/{step}`
- If all steps are `approved` → "All steps completed. Use /log, /maintain, /add-feature."

6. If any documents have status `needs_update`, show a warning:

```
⚠ Documents needing update: prd, user-flows (upstream changed)
  Run /update {doc-name} to refresh, or /maintain to audit all.
```

## Rules

- This command is READ-ONLY. Never modify `project-state.json` or any document.
- Never log to `actions.log` (this is purely informational).
- Always read state fresh — never cache.

---
description: Execute next pending development task from the plan. Pass task ID to run specific task.
argument-hint: "[task_id e.g. B-003] [--auto]"
---

# /dev $ARGUMENTS

## Pre-flight Checks

1. Read `.claude/state/project-state.json`.
2. Verify `current_step` is `"dev"`.
3. Verify `steps.plan-development.status` is `"approved"`.
4. Read `.claude/state/development-plan.md` — the full task list.

## Mark Step In Progress

On the first `/dev` invocation, if `steps.dev.status` is `"not_started"`:
1. Set `steps.dev.status` = `"in_progress"`
2. Set `steps.dev.started_at` = ISO timestamp
3. Log: `[{timestamp}] [STATE] step dev: not_started → in_progress`

If `steps.dev.status` is already `"in_progress"`, skip this section.

## Task Selection

**If `$ARGUMENTS` contains a task ID** (e.g. `B-003`):
- Find that specific task in the plan.
- If not found — stop: "Task {id} not found in development plan."
- If status is not `"pending"` — stop: "Task {id} is already {status}."
- Check all tasks in its `Depends On` column have status `"done"`. If not — stop: "Task {id} is blocked by: {blocked_ids}."

**If `$ARGUMENTS` is empty**:
- Scan the task table top to bottom.
- Find the FIRST task where `status = "pending"` AND all dependencies have `status = "done"`.
- If no task is available — check if all tasks are done. If yes: congratulate user, suggest next steps. If no: tell user which tasks are blocked and why.

## Display Task Before Execution

Show the selected task to the user:

```
┌─────────────────────────────────────────────────────────────┐
│  Task {ID}: {Task description}                              │
│  Agent: {agent}                                             │
│  Depends on: {deps} ✓                                       │
│  Acceptance criteria:                                       │
│    • {AC line 1}                                            │
│    • {AC line 2}                                            │
├─────────────────────────────────────────────────────────────┤
│  Execute this task? [Press Enter to continue]               │
└─────────────────────────────────────────────────────────────┘
```

Wait for user confirmation (Enter = yes, any text = skip to that task or abort).

## Execution — Delegate to Appropriate Agent

Determine the correct agent from the task's `Agent` column. Build a context-aware prompt:

```
Agent(subagent_type="{agent from task}", prompt="""
You are implementing a specific development task.

<task>
ID: {task_id}
Description: {task description}
Category: {category}
Acceptance Criteria:
{AC from the plan}
</task>

<project_context>
Stack: Read docs/phase-6-architecture/technical-architecture.md for stack details.
Conventions: Read docs/phase-6-architecture/dev-conventions.md for naming and style.
Data model: Read docs/phase-6-architecture/data-model.md if this task involves DB.
API spec: Read docs/phase-6-architecture/api-reference.md if this task involves endpoints.
Design: Read docs/phase-5-design/design-system.md if this task involves UI.
Copy: Read docs/phase-3-product/content-copy-doc.md if this task involves user-facing text.
Landing: Read docs/phase-4-marketing/landing-page-copy.md if this task involves the landing page.
PRD: Read docs/phase-3-product/prd.md for feature requirements.
User flows: Read docs/phase-3-product/user-flows.md if implementing a flow.
Pages map: Read docs/phase-3-product/pages-screens-map.md if building a screen.
</project_context>

<rules>
1. Read ONLY the docs relevant to this specific task — don't load everything.
2. Write production-quality code. Follow dev-conventions.md exactly.
3. Include error handling, loading states, input validation.
4. Write tests if the AC mentions tests or if creating business logic.
5. After implementing, verify ALL acceptance criteria are met.
6. If you need to install a dependency, do it and note it.
7. If you find the AC ambiguous, make a reasonable decision and document it.
8. Do NOT modify any files outside the scope of this task.
</rules>

<output_format>
When complete, report:
- Files created/modified (with paths)
- Dependencies added (if any)
- How each AC was met
- Any decisions or assumptions made
</output_format>
""")
```

## Post-Execution Validation

After the agent completes, verify acceptance criteria:

1. **File existence**: Check that expected files from the task output exist.
2. **Syntax check**: If code files were created/modified:
   - Run linter if configured (from dev-conventions)
   - Run type check if TypeScript project
   - Run the specific test if task AC includes tests
3. **AC mapping**: For each acceptance criterion, verify it was addressed in the agent's output.

**If validation passes:**
- Update the task's status to `"done"` in `development-plan.md`
- Log success

**If validation fails:**
- Show which AC failed
- Ask user: "Retry task? (Y = retry / S = skip / M = mark done manually)"
- On retry: re-run the agent with additional context about what failed
- On skip: mark as `"skipped"` — may block downstream tasks
- On manual: mark as `"done"` — user takes responsibility

## State Update & Logging

1. Update `development-plan.md`: set task status to `"done"` with timestamp.
2. If this was the LAST task: update `project-state.json` → `steps.dev.status = "completed"`.
3. Append to `actions.log`:
   ```
   [{timestamp}] [COMMAND] /dev {task_id} started | agent: {agent}
   [{timestamp}] [AGENT] {agent} completed task {task_id} | files: {N} | duration: ~{N}min
   [{timestamp}] [STATE] task {task_id}: pending → done
   ```

## Output to User

```
[Task: {ID} ✓]
{Task description}

Files:
  + src/app/api/users/route.ts      (created)
  + src/lib/db/migrations/001.sql   (created)
  ~ package.json                    (modified — added @prisma/client)

Acceptance criteria:
  ✓ Migration runs successfully
  ✓ Table exists with correct columns
  ✓ Index on email (unique)

Progress: {done}/{total} tasks ({percent}%)
━━━━━━━━━━━━━━━━━━━━ {percent}%

Next task: {next_task_id} — {next_task_description}
Run /dev to continue, or /dev {specific_id} for a different task.
```

## Auto Mode

If user runs `/dev --auto` or the plan has `auto_mode: true`:
- Skip confirmation prompt
- After each task, immediately pick the next pending task
- Continue until: error, all tasks done, or user interrupts (Ctrl+C)
- Log each task completion but only show summary at the end
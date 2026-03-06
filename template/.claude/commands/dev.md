---
description: Execute next pending development task from the plan. Pass task ID to run specific task, or use --phase to work phase by phase.
argument-hint: "[task_id e.g. B-003] [--phase setup|database|backend|frontend|content|launch] [--auto] [--parallel] [--no-tests] [--review]"
---

# /dev $ARGUMENTS

## Pre-flight Checks

1. Read `.claude/state/project-state.json`.
2. Verify `current_step` is `"dev"`.
3. Verify `steps.plan-development.status` is `"approved"` or `"skipped"`.
4. Read `.claude/state/development-plan.md` — the full task list.

## Mark Step In Progress

On the first `/dev` invocation, if `steps.dev.status` is `"not_started"`:
1. Set `steps.dev.status` = `"in_progress"`
2. Set `steps.dev.started_at` = ISO timestamp
3. Log: `[{timestamp}] [STATE] step dev: not_started → in_progress`

If `steps.dev.status` is already `"in_progress"`, skip this section.

## Phase Mode

**If `$ARGUMENTS` contains `--phase <name>`**:

Map the phase name to plan sections:
```
setup    → Phase 1: Setup & Infrastructure
database → Phase 2: Database
backend  → Phase 3: Backend
frontend → Phase 4: Frontend
content  → Phase 5: Content & Polish
launch   → Phase 6: Integration & Launch
```

Restrict task selection to ONLY tasks in the specified phase section.

Before starting, show phase summary:
```
[Phase: {name}]
Goal: {goal from plan section header}
Tasks: {done}/{total} ({percent}%)

Pending tasks:
  {ID}: {description} (depends on: {deps})
  ...

Starting phase. Press Enter to continue.
```

When the LAST task in a phase completes, show phase completion:
```
[Phase: {name} done]
Goal achieved: {done when text from plan}

  {N} tasks completed
  {list of tasks with checkmarks}

Next phase: {next phase name}
Run /dev --phase {next} to continue.
```

## Task Selection

**If `$ARGUMENTS` contains a task ID** (e.g. `B-003` or `FT-1-003`):
- Find that specific task in the plan (search all sections including Feature sections).
- If not found — stop: "Task {id} not found in development plan."
- If status is not `"pending"` — stop: "Task {id} is already {status}."
- Check all tasks in its `Depends On` column have status `"done"`. If not — stop: "Task {id} is blocked by: {blocked_ids}."

**If `$ARGUMENTS` is empty** (or only contains flags like --auto):
- Scan the task table top to bottom (across all phases).
- Find the FIRST task where `status = "pending"` AND all dependencies have `status = "done"`.
- If `--phase` is active, restrict to that phase only.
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
Landing: Read docs/phase-4-marketing/landing-page-copy.md if this task involves the landing page (skip in solo mode — use content-copy-doc instead).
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

## Test Generation (after task completion)

After a task passes validation and is marked "done", automatically generate tests — unless `--no-tests` flag is set.

**Skip conditions** (no tests generated):
- `$ARGUMENTS` contains `--no-tests`
- Task category is SETUP, DEPLOY, or CONFIG (infrastructure tasks, not testable code)
- Task only created/modified non-code files (markdown, config, YAML)

**If tests should be generated:**

```
Agent(subagent_type="test-writer", prompt="""
Generate tests for the code just implemented.

Task: {task_id} — {task description}
Category: {category}
Files created/modified:
{file_list from agent output — one per line}

Instructions:
1. Read each source file to understand what it does
2. Determine test type per file (unit / integration / component / e2e)
3. Write co-located tests next to source files
4. Write e2e tests in tests/e2e/ for critical flows (auth, billing)
5. Run tests after writing: npm run test -- {test_file}
6. If tests fail due to test code issues, fix them
7. Do NOT modify source code — only create test files

Read docs/phase-6-architecture/dev-conventions.md for test config.
""")
```

After test generation, show test summary:
```
Tests: {test_count} tests in {file_count} files ({pass_count} passed)
```

If test generation fails or tests don't pass, show warning but do NOT block task completion:
```
⚠ Test generation: {issue}. Tests may need manual review.
```

## Code Review (security-critical tasks)

After tests are generated (or skipped), automatically run code review for security-critical task categories:

**Auto-review categories**: AUTH, BILLING, any task with "security" or "permission" in its description.

**Manual trigger**: `/dev --review` runs review for every task, not just security-critical ones.

```
Agent(subagent_type="code-reviewer", prompt="""
Review the code changes from task {task_id}.

Files created/modified:
{file_list}

Check against:
- docs/phase-6-architecture/dev-conventions.md
- docs/phase-6-architecture/security-privacy-doc.md
- OWASP security checklist

Focus on CRITICAL issues only for auto-review.
Report findings by severity: CRITICAL / WARNING / SUGGESTION.
""")
```

**If CRITICAL issues found:**
- Show issues to user
- Ask: "Fix critical issues? (F = fix / I = ignore / S = skip review)"
- On Fix: delegate to the original task agent with fix instructions, then re-review
- On Ignore: log that user acknowledged the issue
- On Skip: continue without review

**If no CRITICAL issues:**
- Show one-line summary: "Code review: clean ({warning_count} warnings, {suggestion_count} suggestions)"

## State Update & Logging

1. Update `development-plan.md`: set task status to `"done"` with timestamp.
2. If tests were generated: log test files and results.
3. If code review ran: log findings summary.
4. If this was the LAST task: update `project-state.json` → `steps.dev.status = "completed"`.
5. Append to `actions.log`:
   ```
   [{timestamp}] [COMMAND] /dev {task_id} started | agent: {agent}
   [{timestamp}] [AGENT] {agent} completed task {task_id} | files: {N} | duration: ~{N}min
   [{timestamp}] [TESTS] {test_count} tests generated for {task_id} | passed: {pass_count}/{test_count}
   [{timestamp}] [REVIEW-CODE] task {task_id} reviewed | critical: {N} | warnings: {N}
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

Tests: {test_count} tests in {file_count} files (all passed)
Review: clean (0 critical, 2 warnings)

Phase: {current phase name} — {phase_done}/{phase_total} tasks
Progress: {done}/{total} tasks ({percent}%)
━━━━━━━━━━━━━━━━━━━━ {percent}%

Next task: {next_task_id} — {next_task_description}
Run /dev to continue, or /dev {specific_id} for a different task.
```

## Auto Mode

If user runs `/dev --auto`:
- Skip confirmation prompt
- After each task, immediately pick the next pending task
- Continue until: error, all tasks done, or user interrupts (Ctrl+C)
- Log each task completion but only show summary at the end

## Parallel Mode

If user runs `/dev --parallel`:

### Task Selection for Parallel Execution

1. Scan all `pending` tasks whose dependencies are all `done`.
2. Group eligible tasks by category (SETUP, DATABASE, BACKEND-API, AUTH, FRONTEND-SHELL, etc.).
3. Select up to 3 tasks for parallel execution with these safety rules:
   - **Never parallelize tasks from the SAME category** — they may edit the same files.
   - **Safe parallel pairs**: BACKEND + FRONTEND, BACKEND + CONTENT, FRONTEND + CONTENT, DEPLOY + CONTENT.
   - **Never parallel**: Two DATABASE tasks, two BACKEND-API tasks, two tasks that share dependencies.

### Parallel Execution

For each selected task, launch an agent with worktree isolation:

```
Agent(subagent_type="{agent}", isolation="worktree", run_in_background=true, prompt="...")
```

Show parallel progress:

```
[Parallel /dev] Running 3 tasks simultaneously:
  ▸ B-005: Create billing API routes          (backend-developer)
  ▸ F-003: Build dashboard layout             (frontend-developer)
  ▸ C-001: Landing page HTML content          (content-writer)
```

### Handling Completion

As each background agent completes:
1. Show individual completion message with files created.
2. Run post-execution validation for each.
3. Update task status in `development-plan.md`.
4. If a task fails, show error but don't block others.

After all parallel tasks finish:

```
[Parallel /dev ✓] 3 tasks completed
  ✓ B-005: Create billing API routes          — 3 files
  ✓ F-003: Build dashboard layout             — 5 files
  ✓ C-001: Landing page HTML content          — 2 files

Progress: {done}/{total} tasks ({percent}%)
━━━━━━━━━━━━━━━━━━━━ {percent}%

Next eligible parallel batch: {list next 2-3 tasks}
Run /dev --parallel to continue, or /dev for single-task mode.
```

### Conflict Resolution

If worktree merges produce conflicts (both tasks edited the same file):
1. Show which files conflict.
2. Ask user: "Resolve manually (M) or keep task {X}'s version (X) or task {Y}'s version (Y)?"
3. After resolution, commit the merge.

### Combining Flags

`/dev --parallel --auto` = parallel auto-mode. Continuously launches parallel batches until all tasks are done or an error occurs.
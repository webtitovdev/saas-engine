---
description: Review source code for security, quality, and architecture issues. Reviews git diff, specific files, or a dev task output.
argument-hint: "[--task B-003] [--diff] [--full] [file paths...]"
---

# /review-code $ARGUMENTS

## Pre-flight Checks

1. Read `.claude/state/project-state.json`.
2. Verify `current_step` is `"dev"` or `steps.dev.status` is `"in_progress"` or `"completed"`.
3. Check that `src/` directory exists and has code files.
4. If no code exists — stop: "No source code found. Run /dev first."

## Determine Scope

**If `$ARGUMENTS` contains `--task <task_id>`** (e.g. `--task B-003`):
- Read `.claude/state/development-plan.md`
- Find the task by ID
- If task status is not `"done"` — stop: "Task {id} is not completed yet."
- Get the list of files created/modified by this task from the plan or git log
- Review only those files

**If `$ARGUMENTS` contains `--diff`**:
- Run: `git diff --name-only HEAD~1` (or `git diff --name-only --cached` if staged)
- Filter to only `src/` files (skip config, docs, tests)
- Review those files

**If `$ARGUMENTS` contains `--full`**:
- Glob `src/**/*.{ts,tsx}` — exclude `*.test.*`, `*.spec.*`, `node_modules/`
- Review ALL source files (warn if > 50 files: "Full review of {N} files. This may take a while.")

**If `$ARGUMENTS` contains file paths**:
- Review only the specified files
- Validate they exist

**If `$ARGUMENTS` is empty**:
- Default to `--diff` behavior (review recent changes)
- If no git changes, show: "No changes to review. Use --full to review all code, or specify file paths."

## Execute Review

Delegate to code-reviewer agent:

```
Agent(subagent_type="code-reviewer", prompt="""
Review the following source files for security, quality, and architecture issues.

Files to review:
{file_list — one path per line}

Project context:
- Read docs/phase-6-architecture/dev-conventions.md for coding standards
- Read docs/phase-6-architecture/security-privacy-doc.md for auth/security rules
- Read docs/phase-6-architecture/data-model.md for expected DB schema

For each file:
1. Read the file completely
2. Run through the security checklist (OWASP top 10)
3. Check code quality (error handling, types, naming, duplication)
4. Check architecture (server/client boundary, tenant scoping, data fetching)
5. Check performance (bundle size, React patterns, DB queries)

Report findings with severity: CRITICAL / WARNING / SUGGESTION
Include file path, line number, issue description, and fix suggestion.
""")
```

## Display Results

Show the review report from the agent:

```
[Command: /review-code]
[Scope: {diff|task B-003|full|N files}]

{agent's formatted report}
```

### If CRITICAL issues found:

```
{critical_count} critical issue(s) found. These should be fixed before deployment.

Actions:
  [F] Fix all critical issues automatically
  [L] List details and fix one by one
  [I] Ignore and continue (not recommended)
```

**On [F] Fix all:**
- For each CRITICAL issue, determine the appropriate agent (backend-developer or frontend-developer) based on file path
- Delegate fix:
  ```
  Agent(subagent_type="{agent}", prompt="""
  Fix this security/critical issue:

  File: {file_path}
  Issue: {description}
  Fix: {suggested fix}

  Apply the fix. Do not change anything else in the file.
  """)
  ```
- After all fixes, re-run the review to verify
- Show updated report

**On [L] List and fix:**
- Show each CRITICAL issue one by one
- For each: "Fix this? (Y/N/S=skip)"
- Fix individually, show diff after each

**On [I] Ignore:**
- Log: `[{timestamp}] [REVIEW-CODE] {N} critical issues ignored by user`
- Continue without fixing

### If no CRITICAL issues:

```
No critical issues. {warning_count} warnings, {suggestion_count} suggestions.
Code is safe to deploy.
```

## Logging

```
[{timestamp}] [COMMAND] /review-code started | scope: {scope} | files: {N}
[{timestamp}] [REVIEW-CODE] completed | critical: {N} | warnings: {N} | suggestions: {N}
[{timestamp}] [REVIEW-CODE] fix applied | issue: {id} | file: {path}  (if fixes were applied)
```

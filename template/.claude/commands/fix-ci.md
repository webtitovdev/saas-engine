---
description: Analyze CI/CD failure logs and automatically fix the issue. Paste error output or use --last to fetch the latest failed GitHub Actions run.
argument-hint: "[error text] [--last] [--commit] [--push]"
---

# /fix-ci $ARGUMENTS

## Pre-flight Checks

1. Read `.claude/state/project-state.json`.
2. Verify `steps.dev.status` is `"in_progress"` or `"completed"` (code must exist to fix).
3. Check that `src/` directory exists.

## Obtain CI Error Log

**If `$ARGUMENTS` contains `--last`**:
- Run: `gh run list --status failure --limit 1 --json databaseId,conclusion,name,headBranch`
- If no failed runs: "No recent CI failures found. All green!"
- Get run ID, then: `gh run view {run_id} --log-failed`
- Parse the output

**If `$ARGUMENTS` contains error text** (pasted by user):
- Use the pasted text directly as the error log

**If `$ARGUMENTS` is empty**:
- Ask user: "Paste the CI error output, or use `/fix-ci --last` to fetch the latest failed run."

## Classify Error

Parse the error log and classify into one of these categories:

```
Category        │ Detection Pattern                              │ Priority
────────────────┼────────────────────────────────────────────────┼──────────
TYPE_ERROR      │ "error TS", "Type '", "tsc --noEmit"           │ 1
LINT_ERROR      │ "eslint", "Lint", "warning  ", "error  "       │ 2
TEST_FAILURE    │ "FAIL", "vitest", "AssertionError", "expect("  │ 3
BUILD_ERROR     │ "Build error", "next build", "Module not found"│ 4
SCHEMA_ERROR    │ "prisma validate", "schema.prisma"             │ 5
DEP_ERROR       │ "npm ci", "ERESOLVE", "peer dep", "lockfile"   │ 6
FORMAT_ERROR    │ "prettier", "Code style", "--check"            │ 7
E2E_FAILURE     │ "playwright", "test.spec", "Timeout"           │ 8
UNKNOWN         │ (none of the above)                            │ 9
```

Extract from the error log:
- **Error message** — the actual error text
- **File path** — which file(s) failed (from stack trace or error output)
- **Line number** — where the error occurred (if available)

## Fix Strategy

### TYPE_ERROR (TypeScript compilation)

```
1. Parse error: extract file path, line number, error code (e.g. TS2345)
2. Read the failing file
3. Determine fix based on error code:
   - TS2345 (argument type mismatch) → fix type or add assertion
   - TS2322 (type assignment) → fix return type or variable type
   - TS2304 (name not found) → add import or declaration
   - TS2339 (property not exist) → fix property name or add to interface
   - TS7006 (implicit any) → add explicit type annotation
4. Agent: backend-developer or frontend-developer (by file path)
5. Verify: npx tsc --noEmit
```

### LINT_ERROR (ESLint)

```
1. Try auto-fix first: npx eslint --fix {files}
2. If auto-fix resolves all → done
3. If errors remain → read each error, determine fix:
   - no-unused-vars → remove import or add _ prefix
   - react-hooks/exhaustive-deps → add to dependency array or suppress
   - @typescript-eslint/no-explicit-any → add proper type
4. Verify: npm run lint
```

### TEST_FAILURE (Vitest/Jest)

```
1. Parse: which test file failed, which test case
2. Read the test file AND the source file it tests
3. Determine if failure is in:
   a. Test code (wrong assertion, outdated mock) → fix test
   b. Source code (bug introduced) → fix source
   c. Environment (missing mock, DB state) → fix test setup
4. Agent: test-writer (for test fixes) or backend/frontend-developer (for source fixes)
5. Verify: npm run test -- {test_file}
```

### BUILD_ERROR (Next.js build)

```
1. Parse: error type
   - "Module not found" → missing import, wrong path, uninstalled package
   - "Client component" → 'use client' directive needed or server import in client
   - "Dynamic server usage" → server function used in static page
   - "Image optimization" → next/image config issue
2. Read the failing file and its imports
3. Fix based on error type
4. Verify: npm run build
```

### SCHEMA_ERROR (Prisma)

```
1. Parse: which part of schema.prisma failed
2. Read prisma/schema.prisma
3. Fix: syntax error, missing relation, invalid type
4. Verify: npx prisma validate
```

### DEP_ERROR (npm/package)

```
1. If lockfile mismatch:
   - Run: rm package-lock.json && npm install
2. If peer dependency conflict:
   - Read error, determine which package conflicts
   - Update the conflicting package or add overrides to package.json
3. If package not found:
   - Run: npm install {missing-package}
4. Verify: npm ci
```

### FORMAT_ERROR (Prettier)

```
1. Run: npx prettier --write .
2. This always fixes the issue (Prettier is deterministic)
3. Verify: npx prettier --check .
```

### E2E_FAILURE (Playwright)

```
1. Parse: which test, which step, what assertion failed
2. Read the test file
3. Determine cause:
   - Timeout → increase timeout or fix slow page
   - Selector not found → element changed, update selector
   - Assertion failed → behavior changed, update test or fix code
4. Agent: test-writer (for test updates) or frontend-developer (for UI fixes)
5. Verify: npx playwright test {test_file}
```

### UNKNOWN

```
1. Show raw error to user
2. Ask: "I couldn't classify this error. Can you provide more context?"
3. If user provides context, retry classification
```

## Execute Fix

1. **Delegate to appropriate agent:**
   ```
   Agent(subagent_type="{agent}", prompt="""
   Fix this CI failure:

   Category: {category}
   Error: {error_message}
   File: {file_path}:{line_number}

   Read the file, understand the error, and apply the minimal fix.
   Do NOT refactor or improve unrelated code.

   After fixing, run the verification command to confirm the fix works:
   {verify_command}
   """)
   ```

2. **Verify locally:**
   - Run the same CI step that failed: `{verify_command}`
   - If passes → success
   - If fails with NEW error → attempt fix (max 3 attempts total)
   - If fails with SAME error → stop, show to user: "Could not auto-fix. Manual intervention needed."

3. **Show diff:**
   ```
   [fix-ci: {category}]

   Error: {error_message}

   Fix applied:
   {git diff output — files changed}

   Verification: {verify_command} — PASSED
   ```

## Post-Fix Actions

**If `$ARGUMENTS` contains `--commit`**:
- Stage fixed files: `git add {files}`
- Commit: `git commit -m "fix: {category} — {short description of fix}"`
- Show commit hash

**If `$ARGUMENTS` contains `--push`** (implies --commit):
- Commit as above
- Push: `git push`
- Show: "Fix pushed. CI should re-run automatically."

**If neither flag:**
- Show diff and ask: "Commit this fix? (Y = commit / P = commit + push / N = keep unstaged)"

## Multiple Errors

If CI log contains multiple errors:
1. Sort by priority (see Category table above)
2. Fix highest priority first (type errors before lint errors)
3. After fixing one category, re-run verify — sometimes fixing types also fixes build
4. Show progress: "Fixed {N}/{total} errors. {remaining} remaining."
5. Continue until all fixed or max attempts reached

## Logging

```
[{timestamp}] [COMMAND] /fix-ci started | category: {category} | source: {--last|pasted}
[{timestamp}] [FIX-CI] error classified | type: {category} | file: {path} | error: {first 80 chars}
[{timestamp}] [FIX-CI] fix applied | file: {path} | verify: {pass|fail}
[{timestamp}] [FIX-CI] completed | fixed: {N}/{total} | committed: {yes|no} | pushed: {yes|no}
```

## Output

```
[Command: /fix-ci]

Error detected: {category}
  {error_message (truncated)}
  File: {file_path}:{line}

Fix applied:
  ~ {file1} (modified)
  ~ {file2} (modified)

Verification: {verify_command}
  Result: PASSED

{if --commit: "Committed: {hash} — fix: {message}"}
{if --push:   "Pushed to {branch}. CI will re-run."}
{if neither:  "Run `git add . && git commit` to save the fix."}
```

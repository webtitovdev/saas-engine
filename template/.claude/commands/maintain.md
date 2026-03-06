---
description: Check all documents for freshness, detect stale content, suggest cleanup. Run periodically to keep docs in sync with code.
---

# /maintain

## Pre-flight Checks

1. Read `.claude/state/project-state.json`.
2. Read `.claude/state/development-plan.md` if it exists (to understand what's been built).
3. This command can run at ANY point — no step prerequisite.

## Execution — Delegate to Maintainer Agent

```
Agent(subagent_type="maintainer", prompt="""
You are auditing all project documents for freshness and consistency.

<task>
1. Read `.claude/state/project-state.json` to understand document statuses.
2. Read every document in `docs/` that has status "approved" or "needs_update".
3. If `src/` has code, scan it to detect drift between docs and implementation.
4. For each document, evaluate:

FRESHNESS CHECK:
- When was it last updated? (from metablock `updated` field)
- Is any information clearly outdated? (e.g. doc says 3 tiers but code has 4)
- Are there [ASSUMPTION] tags that should now be resolved?

CONSISTENCY CHECK:
- Do referenced documents still exist?
- Do cross-references match? (e.g. Pages Map mentions screens that exist in UI specs)
- Do numbers match across documents? (e.g. feature count in PRD vs Pages Map)

CASCADE CHECK:
- Were any upstream documents updated after downstream ones?
  (e.g. PRD updated 2 days ago but User Flows unchanged — stale)

CLEANUP CHECK:
- Are there documents with status "needs_update" that haven't been fixed?
- Are there `[TODO]` or `[TBD]` markers that should be resolved?
- Are there duplicate or contradictory statements across documents?

5. Generate a maintenance report.
</task>

<output_format>
Create or overwrite `.claude/state/maintenance-report.md`:

```markdown
# Maintenance Report
Generated: {date}

## Summary
- Documents scanned: {N}
- Issues found: {N} (critical: {N}, warning: {N}, info: {N})

## Critical Issues (must fix)
| Document | Issue | Recommendation |
|----------|-------|----------------|
| prd.md | Feature list doesn't match implemented code | Run /update prd |
| ... | ... | ... |

## Warnings (should fix)
| Document | Issue | Recommendation |
|----------|-------|----------------|
| ... | ... | ... |

## Info (nice to fix)
| Document | Issue | Recommendation |
|----------|-------|----------------|
| ... | ... | ... |

## Stale Documents (not updated in 7+ days with code changes)
- docs/phase-3-product/prd.md (last updated: {date})
- ...

## Unresolved Assumptions
- docs/phase-1-idea/idea-brief.md: [ASSUMPTION] "{text}"
- ...
```
</output_format>
""")
```

## Post-Execution

1. Present the report summary to the user.
2. If critical issues found — recommend which `/update` commands to run.
3. **If any documents have `needs_update` status** — list them and ask:
   ```
   {N} document(s) have stale content (needs_update):
     - {doc1} (upstream {upstream_doc} changed)
     - {doc2} (upstream {upstream_doc} changed)

   Resolve now? (Y/N)
   ```
   If yes: run `/update {doc}` for each in dependency order (upstream docs first, then downstream).
   If no: leave as-is, they'll show up again on next /maintain or /status.
4. Log:
   ```
   [{timestamp}] [COMMAND] /maintain started | documents_scanned: {N}
   [{timestamp}] [AGENT] maintainer completed | issues: {N} (critical: {N}, warning: {N})
   [{timestamp}] [COMMAND] /maintain completed
   ```

## Output to User

```
[Command: /maintain]
[Status: ✓ Audit complete]

Documents scanned: {N}

🔴 Critical: {N} issues
🟡 Warning:  {N} issues
🔵 Info:     {N} issues

Top actions:
  1. /update prd — feature list drift detected
  2. /update user-flows — new flow not documented
  3. /update api-reference — 3 endpoints added in code but missing from doc

Full report: .claude/state/maintenance-report.md
```
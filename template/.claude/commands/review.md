---
description: Review documents from the current or specified step one by one. Shows content and asks for approve/edit/regenerate.
argument-hint: "[step-name or document-name]"
---

# /review $ARGUMENTS

## Pre-flight Checks

1. Read `.claude/state/project-state.json`.
2. Determine which documents to review:

**If `$ARGUMENTS` is a step name** (e.g. `build-idea`):
- Review all documents produced by that step.

**If `$ARGUMENTS` is a document name** (e.g. `prd` or `idea-brief`):
- Review only that specific document. Look up its path in `project-state.json` documents section.

**If `$ARGUMENTS` is empty**:
- Find the most recently completed step that has NOT been approved yet.
- Review all documents from that step.
- For each step, determine its documents by checking which documents' paths correspond to the step's phase. For the plan-development step, the document is `.claude/state/development-plan.md`.

3. If no documents need review — tell user: "Nothing to review. Run the next build command."

## Review Process

For each document in the review set, present it to the user:

```
┌─────────────────────────────────────────────────────────────┐
│  Review [{N}/{total}]: {document name}                      │
│  Path: docs/{phase}/{filename}                              │
│  Status: {current status}                                   │
│  Type: {frozen/snapshot/log/tracker}                         │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  {Display document content — full text}                     │
│                                                             │
├─────────────────────────────────────────────────────────────┤
│  Actions:                                                   │
│    [A] Approve — mark as reviewed, move to next             │
│    [E] Edit — tell me what to change                        │
│    [R] Regenerate — discard and rebuild from scratch         │
│    [S] Skip — move to next without decision                 │
│    [Q] Quit — stop review, keep progress                    │
└─────────────────────────────────────────────────────────────┘
```

### On [A] Approve
- Set document status to `"reviewed"` in `project-state.json`.
- Log: `[{timestamp}] [REVIEW] {filename} approved by user | step: {step}`
- Move to next document.

### On [E] Edit

**Frozen document guard:** If the document type is `frozen` (check metablock `type` field):
- Warn: "⚠ This is a frozen document ({document name}). Editing it will trigger cascade updates to all downstream documents. This is a significant change — are you sure? (Y/N)"
- Look up downstream docs from cascade-logic skill and show count: "This will mark {N} downstream documents as needs_update."
- If user declines, return to the action menu.
- If user confirms, proceed with the edit and apply cascade after (same as /update does for frozen docs).

- Ask user: "What should I change? Describe the edit."
- Read user's feedback.
- Apply the edit to the document (use the appropriate agent if needed):
  ```
  Agent(subagent_type="{owner agent — look up in .claude/skills/cascade-logic/SKILL.md → Document Ownership table}", prompt="""
  Edit this document based on user feedback.

  Document: {path}
  Current content: {read file}

  User's edit request:
  {user's feedback}

  Rules:
  - Keep the document structure and metablock intact.
  - Only change what the user asked for.
  - Update the `updated` date in the metablock.
  """)
  ```
- After edit: show the changed sections to the user, ask again: Approve / Edit more / Revert.
- Log: `[{timestamp}] [REVIEW] {filename} edited | feedback: "{first 50 chars}"`

### On [R] Regenerate
- Confirm with user: "This will discard the current document and regenerate it. Continue? (Y/N)"
- If confirmed: re-run the original agent for just this one document.
- After regeneration: present the new version for review.
- Log: `[{timestamp}] [REVIEW] {filename} regenerated | step: {step}`

### On [S] Skip
- Move to next document without changing status.
- Log: `[{timestamp}] [REVIEW] {filename} skipped`

### On [Q] Quit
- Stop the review loop. Show summary of progress so far.

## Review Summary

After all documents are reviewed (or user quits):

```
[Command: /review]
[Step: {step_name}]

Review summary:
  ✓ idea-brief.md         — approved
  ✓ competitor-analysis.md — approved (edited 1x)
  ○ ip-registry.md         — skipped
  ✓ market-research.md     — approved
  ✓ customer-research.md   — approved
  ✓ validation-verdict.md  — approved (regenerated)

{approved_count}/{total} approved.
```

If all documents in the step are approved:
```
All documents approved. Run /approve to lock this step and proceed.
```

If some are skipped or not reviewed:
```
{N} documents not yet approved. Run /review again to continue, or /approve to proceed anyway.
```

## Logging

Log the review session:
```
[{timestamp}] [COMMAND] /review started | step: {step} | documents: {N}
[{timestamp}] [REVIEW] {filename} {action} | step: {step}
...
[{timestamp}] [COMMAND] /review completed | approved: {N}/{total} | step: {step}
```
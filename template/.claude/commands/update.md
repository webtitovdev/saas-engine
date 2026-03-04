---
description: Update a specific document with new information or changes. Respects document lifecycle types.
argument-hint: "[document-name e.g. prd or competitor-analysis]"
---

# /update $ARGUMENTS

## Pre-flight Checks

1. Read `.claude/state/project-state.json`.

2. If `$ARGUMENTS` is empty — stop: "Specify which document to update. Example: /update prd"

3. Find the document: search `docs/` for a file matching `$ARGUMENTS` (fuzzy: `prd` matches `prd.md`, `competitor` matches `competitor-analysis.md`).

4. If not found — list all available documents and ask user to pick one.

5. Read the document's metablock. Check its `type`:

| Type | Rule |
|------|------|
| `frozen` | **Frozen document.** Warn: "This document was locked at approval. Changing it will trigger cascade updates to {N} downstream docs. Proceed? (Y/N)" If confirmed: allow update, set status to `"draft"`, then show cascade warning for downstream docs. |
| `snapshot` | **Overwrite allowed.** The entire document can be regenerated with new data. Old version is replaced. |
| `log` | **Append only.** New entries are added to the TOP (newest first). Existing entries are never modified. |
| `tracker` | **Living document.** Rows can be added, updated, or marked as resolved. Never delete rows. |

## Execution

### For `snapshot` documents:

Ask user: "What needs to change in {document name}? Describe the update."

Read user's feedback, then delegate to the appropriate agent:

```
Agent(subagent_type="{agent that owns this doc — look up in .claude/skills/cascade-logic/SKILL.md → Document Ownership table}", prompt="""
Update this document based on user feedback.

Document path: {path}
Document type: snapshot (full overwrite allowed)
Current content:
{read full file}

User's change request:
{user's feedback}

<rules>
1. Preserve the metablock structure. Update the `updated` date.
2. Change `status` from "approved" to "draft" in metablock.
3. Apply the requested changes while maintaining document structure.
4. If the change affects downstream documents, list them at the end:
   "⚠️ CASCADE: This change may affect: {doc1}, {doc2}. Consider running /update on those too."
5. Keep all existing content that wasn't asked to change.
</rules>
""")
```

### For `log` documents:

Ask user: "What entry should I add to {document name}?"

Append the new entry at the **TOP** of the document's entries section (newest first):
```
### {date} — {entry title}
{entry content from user}
```

### For `tracker` documents:

Ask user: "What should I add or update in {document name}?"

Delegate to agent to add new rows or update existing rows. Never delete rows — mark them as "closed" or "resolved".

## Cascade Warning

After updating a `snapshot` document, check cascade-logic for downstream dependencies.

If downstream documents exist AND have status `"approved"`:
1. Set their status to `"needs_update"` in project-state.json
2. Show the user:

```
⚠️ CASCADE: This update affects downstream documents:
  → user-flows.md (status: approved → needs_update)
  → pages-screens-map.md (status: approved → needs_update)

To propagate changes:
  • Run /update {doc} for each affected document
  • Or run /maintain to audit all documents at once
```

3. Log: `[{timestamp}] [STATE] cascade_update | trigger: {doc} | affected: [list]`

## State Update & Logging

1. Update `project-state.json`: set document status to `"draft"` (for snapshots — document was just edited, downstream docs get "needs_update") or keep as-is (for logs/trackers).
2. Log:
   ```
   [{timestamp}] [COMMAND] /update {document} | type: {type}
   [{timestamp}] [DOCUMENT] {filename} | status: approved → draft | change: "{summary}"
   [{timestamp}] [COMMAND] /update completed | cascade_warning: {yes/no}
   ```

## Output to User

```
[Command: /update {document}]
[Status: ✓ Updated]

Changes applied to docs/{phase}/{filename}:
  • {summary of changes}

Document status: approved → draft
Updated date: {new date}

{cascade warning if applicable}
```
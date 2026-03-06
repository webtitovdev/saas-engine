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

### For documents with `needs_update` status:

If the document's status in project-state.json is `"needs_update"`, this is a **cascade resolution** — not a user-initiated change.

1. Identify the upstream document that triggered the cascade (check actions.log for the most recent `cascade_update` entry mentioning this document, or check which `depends_on` documents were recently modified).
2. Read the upstream document's current content.
3. Delegate to the owner agent with a special prompt:

```
Agent(subagent_type="{owner agent}", prompt="""
This document was marked "needs_update" because an upstream dependency changed.

Document to update: {path}
Current content:
{read full file}

Changed upstream document: {upstream_path}
Current upstream content:
{read upstream file}

Instructions:
1. Compare what changed upstream with what this document currently says.
2. If the upstream change DOES affect this document: patch the affected sections, preserve unaffected sections verbatim, increment minor version, update last_updated.
3. If the upstream change does NOT affect this document: leave content unchanged, just note that the cascade was reviewed.
4. Set status to "draft" in metablock (it will go through /review → /approve again).
5. If THIS document's changes might affect further downstream docs, list them at the end.
""")
```

After the agent finishes:
- Set document status to `"draft"` in project-state.json.
- Check if the agent identified further downstream impacts — if yes, run cascade on those too.
- Tell user: "Document updated to reflect upstream changes. Run /review to inspect."

### For `snapshot` documents (user-initiated):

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
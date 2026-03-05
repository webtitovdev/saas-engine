---
description: Pivot to a new idea direction. Archives current research, resets idea/validation docs, keeps raw research data.
argument-hint: "[new idea description]"
---

# /pivot $ARGUMENTS

## Pre-flight Checks

1. Read `.claude/state/project-state.json`.

2. Verify that at least `research-idea` has been completed or approved. If `research-idea.status` is `not_started` — stop: "Nothing to pivot from. Run /research-idea first."

3. **Solo mode guard**: If `mode` is `"solo"` in project-state.json:
   - Warn user: "Project is in solo mode. /pivot will switch to full pipeline mode. Research files don't exist — you'll need to run /research-idea after the pivot."
   - Require confirmation (Y/N).
   - If confirmed:
     - Set `mode` = `"full"`
     - Set `steps.research-idea.status` = `"not_started"` (was "skipped")
     - Set `steps.build-idea.status` = `"not_started"` (was "skipped")
     - Set `steps.build-marketing.status` = `"not_started"` (was "skipped")
     - Set `current_step` = `"research-idea"` (user must start from research)
     - Skip the "Reset Steps" section below — go straight to "Collect New Direction"
   - Log: `[{timestamp}] [PIVOT] solo mode → full mode | current_step → research-idea`

4. If any step beyond `build-idea` is `approved` or `completed` — warn:
   ```
   ⚠ You have progress beyond the idea phase:
     build-product: {status} ({N} documents)
     ...

   Pivoting will reset ALL steps from build-idea onward.
   Research data will be archived, not deleted.

   Continue? (Y/N)
   ```

## Archive Current State

1. Create archive directory: `research/archive/{YYYY-MM-DD}-{old_idea_slug}/`
   - `old_idea_slug` = first 3 words of current idea, lowercased, joined by hyphens.

2. Copy (not move) current research files to archive:
   - `research/competitors-raw.md` → `research/archive/{dir}/competitors-raw.md`
   - `research/market-raw.md` → `research/archive/{dir}/market-raw.md`
   - `research/audience-raw.md` → `research/archive/{dir}/audience-raw.md`

3. Copy current Phase 1-2 docs to archive (if they have content):
   - `docs/phase-1-idea/*.md` → `research/archive/{dir}/phase-1/`
   - `docs/phase-2-validation/*.md` → `research/archive/{dir}/phase-2/`

4. Log: `[{timestamp}] [PIVOT] archived to research/archive/{dir}/ | files: {N}`

## Reset Steps

Reset the following steps to `not_started` (same logic as /reset):

- `build-idea` and ALL downstream steps.
- Do NOT reset `research-idea` — raw research may still be useful.

For each reset step:
1. Set `status` = `"not_started"`, clear timestamps.
2. Set all documents belonging to that step to `"empty"`.
3. Clear document `last_updated`.

Set `current_step` = `"build-idea"`.

**Note:** Research files in `research/` are NOT cleared. The researcher's raw data stays.
If the user wants fresh research too, they should run `/reset research-idea` separately.

**Warning to user**: "Research data in research/ may not match the new idea direction. Consider running /reset research-idea to redo research, or use the existing research if it's still relevant."

## Collect New Direction

**If `$ARGUMENTS` contains a new idea description:**
- Save it to `project-state.json` under `user_idea` field (overwrite old).

**If `$ARGUMENTS` is empty:**
- Ask user: "Describe your new direction in 2-5 sentences. What changed from the original idea?"
- Save their response to `user_idea`.

Also save the pivot context:
```json
{
  "pivot_history": [
    {
      "date": "YYYY-MM-DD",
      "from": "{old idea first sentence}",
      "to": "{new idea first sentence}",
      "reason": "user-initiated",
      "archive": "research/archive/{dir}/"
    }
  ]
}
```

Append to existing `pivot_history` array if it exists.

## Logging

```
[{timestamp}] [COMMAND] /pivot started | from: "{old idea}" | to: "{new idea}"
[{timestamp}] [PIVOT] archived {N} files to research/archive/{dir}/
[{timestamp}] [STATE] steps reset: build-idea through dev
[{timestamp}] [STATE] current_step → build-idea
[{timestamp}] [COMMAND] /pivot completed
```

## Output to User

```
[Command: /pivot]

Archived previous work:
  📁 research/archive/{dir}/ ({N} files)

Reset steps:
  ↻ build-idea → not_started
  ↻ build-product → not_started
  ↻ ... (all downstream)

New idea saved: "{first 80 chars of new idea}..."

Research data preserved in research/ — your raw competitor, market,
and audience data is still available for the new direction.

Next: Run /build-idea to start shaping the new direction.
  Or run /reset research-idea if you need completely fresh research.
```

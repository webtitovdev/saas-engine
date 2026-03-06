---
description: Check for SaaS Engine framework updates and guide the user through upgrading
---

# /upgrade

Check the current engine version and help the user update the framework.

## Execution

1. Read `.claude/state/project-state.json`
2. Display the current engine version:
   ```
   Current engine version: v{engine_version}
   ```
   If `engine_version` is missing, display: `Current engine version: v0.1.0 (pre-versioning)`

3. Tell the user:
   ```
   To update the framework, run this in the terminal:

     npx create-saas-project@latest update

   Preview changes first (no modifications):

     npx create-saas-project@latest update --dry-run

   What gets updated:
     - .claude/agents/      (all 10 agent prompts)
     - .claude/commands/    (all slash commands)
     - .claude/skills/      (all 20 knowledge bases)
     - .claude/hooks.json   (hook configuration)
     - .claude/mcp.json     (MCP server configuration)
     - CLAUDE.md            (project context)
     - status.js            (terminal dashboard)

   What is NEVER touched:
     - docs/                (all your documentation)
     - research/            (all research data)
     - src/                 (all source code)
     - exports/             (all exports)
     - .claude/state/       (project state — migrated safely)

   A full backup is created before any changes in .claude/backups/.

   Smart migration:
     - New pipeline steps auto-skipped if you're past them
     - New docs in approved steps flagged for /update
     - current_step recalculated automatically
   ```

4. If the user wants to know what version is available, suggest:
   ```
   npm view create-saas-project version
   ```

## Notes

- This command does NOT perform the update itself — it guides the user to run the CLI command.
- The update must be run from the terminal because it needs the latest package from npm.
- After updating, the user should review changes with `git diff`.
- If the user customized any framework files (agents, commands, skills), those customizations will be overwritten but backed up in `.claude/backups/`.

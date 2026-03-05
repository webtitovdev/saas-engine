---
description: Add entry to a log-type document (changelog, migration log, experiments, design decisions).
argument-hint: "[type] [message] — types: changelog, migration, experiment, decision, issue"
---

# /log $ARGUMENTS

## Parse Arguments

Split `$ARGUMENTS` into `type` and `message`:
- First word = type (changelog, migration, experiment, decision, issue)
- Rest = message content

**If `$ARGUMENTS` is empty or only has type without message:**
Ask user what to log.

## Route to Correct Document

| Type | Target Document | Format |
|------|----------------|--------|
| `changelog` | `docs/phase-8-support/changelog.md` | Version entry with changes list |
| `migration` | `docs/phase-6-architecture/database-migrations-log.md` | Migration record |
| `experiment` | `docs/phase-7-growth/experiments-log.md` | Hypothesis + result |
| `decision` | `docs/phase-5-design/design-decisions-log.md` | Decision + rationale |
| `issue` | `docs/phase-8-support/known-issues.md` | Bug/issue record |

If type doesn't match any — show the table and ask user to pick.

## Entry Formats

### changelog
```markdown
### [{date}] v{auto-increment or user-specified}
- **Added**: {what was added}
- **Changed**: {what changed}
- **Fixed**: {what was fixed}
- **Removed**: {what was removed}

{Only include categories that apply. User's message fills the details.}
```

### migration
```markdown
### [{date}] {migration_name}
- **Direction**: up/down
- **Tables affected**: {tables}
- **Description**: {message}
- **Reversible**: yes/no
- **SQL**: `{brief description of what the migration does}`
```

### experiment
```markdown
### [{date}] {experiment name}
- **Hypothesis**: {what we think will happen}
- **Metric**: {what we measure}
- **Variant A**: {control}
- **Variant B**: {treatment}
- **Status**: proposed / running / completed
- **Result**: {pending / outcome}
- **Decision**: {what we do based on result}
```

### decision
```markdown
### [{date}] {decision title}
- **Context**: {why this decision was needed}
- **Decision**: {what was decided}
- **Alternatives considered**: {what else was considered}
- **Rationale**: {why this option was chosen}
- **Consequences**: {what this means going forward}
```

### issue
```markdown
### [{date}] {issue title}
- **Severity**: critical / major / minor
- **Status**: open / investigating / resolved
- **Description**: {message}
- **Steps to reproduce**: {if applicable}
- **Workaround**: {if any}
- **Resolution**: {pending}
```

## Execution

1. Read the target document. If the file does not exist, create it with a minimal metablock (document name, phase, type: log, status: draft, created_by from cascade-logic ownership table) and then proceed.
2. Parse the user's message to fill the template.
3. If the message is brief, expand it into the format intelligently — don't ask for every field.
4. Append the new entry at the TOP of the document's entries section (newest first).
5. Update the document's metablock `updated` date.

## State Update

If the document's status in `project-state.json` is `"empty"`:
1. Set document status to `"draft"` in `project-state.json`.
2. Update metablock `status` to `"draft"`.

If status is anything else — leave as-is (log documents stay in their current status).

## Logging

```
[{timestamp}] [COMMAND] /log {type} | document: {filename}
[{timestamp}] [DOCUMENT] {filename} | entry added: "{first 50 chars of message}"
```

## Output to User

```
[Command: /log {type}]
[Status: ✓ Entry added]

Added to: docs/{phase}/{filename}

{Show the formatted entry}
```
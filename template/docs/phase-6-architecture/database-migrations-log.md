---
document: database-migrations-log
phase: 6-architecture
type: log
status: empty
created_by: backend-developer
depends_on: [data-model]
feeds_into: []
---

# Database Migrations Log

Append-only log. Do not edit past entries — add new ones at the TOP (newest first).

## Migrations

> TODO: Add entries as database schema changes are applied.

| Date | Migration Name | Description | Reversible? | Applied To |
|------|---------------|-------------|-------------|------------|
| <!-- YYYY-MM-DD --> | <!-- e.g., 001_create_users --> | <!-- what changed --> | <!-- yes/no --> | <!-- dev/staging/prod --> |

### Convention
- Migration names: `{NNN}_{description}` (e.g., `001_create_users`, `002_add_projects_table`)
- Always write both UP and DOWN migrations
- Test DOWN migration before deploying UP
- Never modify a migration that's been applied to production — create a new one
---
document: data-model
phase: 6-architecture
type: snapshot
status: empty
created_by: backend-developer
depends_on: [technical-architecture, prd, user-flows]
feeds_into: [api-reference, database-migrations-log, security-privacy-doc]
---

# Data Model

## Entity Relationship Diagram

> TODO: ERD in mermaid or ASCII format.
> ```mermaid
> erDiagram
>   users ||--o{ subscriptions : has
>   users ||--o{ projects : owns
>   projects ||--o{ items : contains
>   subscriptions }o--|| plans : references
> ```
> Show all entities and their relationships.

## Table Definitions

> TODO: Detailed schema for each table.
> For each table:
> - **Table name**: [snake_case]
> - **Description**: what this table stores
> - **Columns**:
>   | Column | Type | Nullable | Default | Constraints | Description |
> - **Indexes**: list of indexes with columns and type (unique, btree, gin)
> - **Foreign keys**: references to other tables
>
> Minimum tables to define: users, profiles, subscriptions, plans,
> plus all domain-specific tables from the PRD.

## RLS Policies

> TODO: Row-level security rules.
> For each table:
> | Policy Name | Operation | Check | Using |
> Rules: users can only see their own data, admins can see all, public tables need no RLS.
> If not using Supabase/Postgres RLS: describe equivalent authorization logic.

## Seed Data

> TODO: Initial data needed for the app to function.
> - Default plans/tiers
> - Default settings/configs
> - Test user accounts (for development)
> - Any lookup/reference data
> Provide as SQL INSERT statements or JSON.
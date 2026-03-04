---
name: database-design
description: SaaS database design patterns, multi-tenancy, PostgreSQL schema, migrations, indexing. Reference for data-model and database-migrations-log docs.
user-invocable: false
---

# Database Design Patterns

Reference for agents filling data-model, technical-architecture (database section), and database-migrations-log documents.

**See also**: security-checklist (RLS policies, data protection), api-design (data access patterns), infrastructure-patterns (database hosting, backups).

## Multi-Tenancy Models

Three approaches. Choose based on primary optimization dimension:

### 1. Shared Database, Shared Tables (tenant_id column)
Best for: scale, cost efficiency, startups.

```sql
CREATE TABLE customers (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id   UUID NOT NULL REFERENCES tenants(id),
  name        VARCHAR(255) NOT NULL,
  email       VARCHAR(255) NOT NULL,
  created_at  TIMESTAMPTZ DEFAULT now(),
  INDEX idx_customers_tenant (tenant_id)
);
```

Pros: simple ops, one migration path, resource pooling, scales to 1000s of tenants.
Cons: noisy neighbor risk, one missing WHERE tenant_id = ? causes data leak.

Mitigations:
- Use Row-Level Security (RLS) in PostgreSQL
- Use ORM libraries that enforce tenant filtering (Rails acts_as_tenant, Django django-multitenant)
- Put tenant_id on EVERY table, even if redundant (helps future sharding)
- Always include tenant_id in JOINs

**Recommendation for startups: use this model.** Simplest to operate, easiest to scale later.

### 2. Shared Database, Separate Schemas
Best for: strict data isolation requirements (healthcare, finance).

Each tenant gets own PostgreSQL schema. Application sets `search_path` per request.
Pros: strong logical isolation, impossible to accidentally query other tenant's data.
Cons: complex migrations (must run per schema), connection pooling challenges.

Use when: compliance requires provable data separation.

### 3. Separate Database per Tenant
Best for: maximum isolation (enterprise, regulated industries).

Pros: complete isolation, can customize per tenant.
Cons: operational nightmare at scale, resource wastage, complex migrations.

Avoid unless: regulatory requirement for physical data separation.

### Decision Matrix

| Factor | Shared Tables | Separate Schemas | Separate DBs |
|---|---|---|---|
| Scale (1000+ tenants) | ✅ Easy | ⚠️ Manageable | ❌ Hard |
| Data isolation | ⚠️ RLS needed | ✅ Good | ✅ Maximum |
| Migration complexity | ✅ One path | ⚠️ Per-schema | ❌ Per-database |
| Cost efficiency | ✅ Best | ⚠️ Medium | ❌ Worst |
| Startup recommended | ✅ Yes | No | No |

## Core Tables Every SaaS Needs

### System Tables (no tenant_id)

```
tenants
  id              UUID PK
  name            VARCHAR(255)
  slug            VARCHAR(100) UNIQUE  -- subdomain or URL identifier
  plan_id         UUID FK → plans
  status          ENUM('trial','active','past_due','canceled','suspended')
  trial_ends_at   TIMESTAMPTZ
  created_at      TIMESTAMPTZ
  updated_at      TIMESTAMPTZ

users
  id              UUID PK
  tenant_id       UUID FK → tenants
  email           VARCHAR(255) UNIQUE
  password_hash   VARCHAR(255)
  name            VARCHAR(255)
  role            ENUM('owner','admin','member','viewer')
  email_verified  BOOLEAN DEFAULT false
  last_login_at   TIMESTAMPTZ
  created_at      TIMESTAMPTZ
  updated_at      TIMESTAMPTZ

plans
  id              UUID PK
  name            VARCHAR(100)
  slug            VARCHAR(50) UNIQUE
  price_monthly   DECIMAL(10,2)
  price_annual    DECIMAL(10,2)
  features        JSONB         -- flexible feature flags
  limits          JSONB         -- usage limits
  is_active       BOOLEAN DEFAULT true
  created_at      TIMESTAMPTZ

subscriptions
  id              UUID PK
  tenant_id       UUID FK → tenants
  plan_id         UUID FK → plans
  status          ENUM('active','past_due','canceled','trialing')
  current_period_start  TIMESTAMPTZ
  current_period_end    TIMESTAMPTZ
  cancel_at             TIMESTAMPTZ
  payment_provider      VARCHAR(50)   -- 'stripe', 'paddle'
  provider_subscription_id  VARCHAR(255)
  created_at      TIMESTAMPTZ
  updated_at      TIMESTAMPTZ

invitations
  id              UUID PK
  tenant_id       UUID FK → tenants
  email           VARCHAR(255)
  role            ENUM('admin','member','viewer')
  token           VARCHAR(255) UNIQUE
  expires_at      TIMESTAMPTZ
  accepted_at     TIMESTAMPTZ
  created_at      TIMESTAMPTZ
```

### Domain Tables (always have tenant_id)

All business-logic tables include:
```sql
tenant_id  UUID NOT NULL REFERENCES tenants(id)
```

Index strategy: compound index (tenant_id, <primary_filter>) on every table.

## PostgreSQL Conventions

### Data Types
- IDs: `UUID` (use gen_random_uuid(), never serial integers for public IDs)
- Timestamps: `TIMESTAMPTZ` (always with timezone)
- Money: `DECIMAL(10,2)` or `BIGINT` (store cents) — never FLOAT
- Status/enum: `VARCHAR` with CHECK constraint, or PostgreSQL ENUM type
- Flexible data: `JSONB` for tenant-specific fields, feature flags
- Text: `VARCHAR(N)` with explicit limits for validated fields, `TEXT` for freeform

### Naming Conventions
- Tables: plural, snake_case (`users`, `billing_invoices`)
- Columns: singular, snake_case (`email`, `created_at`)
- Foreign keys: `{referenced_table_singular}_id` (`tenant_id`, `user_id`)
- Indexes: `idx_{table}_{columns}` (`idx_users_tenant_email`)
- Unique constraints: `uniq_{table}_{columns}`
- Check constraints: `chk_{table}_{description}`

### Standard Columns

Every table should have:
```sql
id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
updated_at  TIMESTAMPTZ NOT NULL DEFAULT now()
```

Use triggers or ORM hooks to auto-update `updated_at`.

### Soft Delete

For tables where deletion history matters:
```sql
deleted_at  TIMESTAMPTZ  -- NULL = active, non-NULL = soft deleted
```

Add `WHERE deleted_at IS NULL` to all queries (or use views).
Use for: users, tenants, subscriptions, core domain entities.
Skip for: logs, events, analytics data.

## Indexing Strategy

### Always Index
- Foreign keys (`tenant_id`, `user_id`, etc.)
- Columns used in WHERE clauses
- Columns used in ORDER BY with LIMIT
- Unique constraints (auto-indexed)

### Compound Indexes
- For multi-tenant: `(tenant_id, <most_filtered_column>)` as first compound index
- Column order matters: most selective first
- Cover the most common query patterns

### Partial Indexes
```sql
-- Only index active records
CREATE INDEX idx_users_active_email
  ON users (email)
  WHERE deleted_at IS NULL;
```

### When NOT to Index
- Low-cardinality columns (boolean, status with 3 values) alone
- Columns only used in INSERT, never queried
- Tables with < 1000 rows (sequential scan is fine)

## Migration Practices

### Migration File Naming
```
YYYYMMDDHHMMSS_descriptive_name.sql
20250115143000_create_users_table.sql
20250115143100_add_email_verified_to_users.sql
```

### Migration Rules
- One migration = one logical change
- Always write both UP and DOWN (rollback)
- Never modify a migration that has been applied to production
- Destructive changes in 2 steps: (1) add new, (2) remove old (after code deployed)
- Test migrations on production-size data copy before applying
- Lock-safe: avoid `ALTER TABLE ... ADD COLUMN ... DEFAULT` on large tables in old PostgreSQL (use `ADD COLUMN` then `UPDATE` in batches)

### Migration Log Format

When filling database-migrations-log:
```
## Migration: [YYYYMMDDHHMMSS] [Name]
Date: YYYY-MM-DD
Author: [agent or human name]
Description: [What and why]
Tables affected: [list]
Reversible: yes/no
SQL UP:
  [SQL statements]
SQL DOWN:
  [SQL statements]
Notes: [performance concerns, data backfill needed, etc.]
```

## Performance Patterns

### Connection Pooling
- Always use connection pooler (PgBouncer, pgcat) in production
- Application should not hold connections — use pool
- Default pool size: 10-20 connections per application instance

### Query Patterns
- Always filter by tenant_id first
- Use LIMIT on all list queries
- Paginate with cursor-based pagination (WHERE id > last_id) for large datasets, not OFFSET
- Avoid SELECT * — list only needed columns
- Use EXPLAIN ANALYZE on slow queries

### Caching Layer
- Cache at application level (Redis) for hot data
- Cache tenant settings, plan limits, feature flags
- Invalidate on write (cache-aside pattern)
- Never cache across tenant boundaries

## Anti-Patterns

- Missing tenant_id on business tables
- Using SERIAL/INT for public-facing IDs (use UUID)
- Storing money as FLOAT (use DECIMAL or integer cents)
- Missing indexes on foreign keys
- Storing files/blobs in database (use object storage, store URL)
- No soft delete on critical entities
- Running migrations without testing on production-size data
- Direct database access from frontend (always go through API)
- N+1 queries in ORM (eager load associations)
- No connection pooling in production
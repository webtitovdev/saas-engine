---
name: api-design
description: REST API design patterns, naming, versioning, pagination, error handling, authentication. Reference for api-reference and technical-architecture docs.
user-invocable: false
---

# API Design Patterns

Reference for agents filling api-reference, technical-architecture (API section), and dev-conventions documents.

**See also**: security-checklist (auth security, OWASP), frontend-architecture (session handling, auth middleware), database-design (RLS authorization).

## URL Structure

```
https://api.{domain}.com/v1/{resource}
```

Base URL: use subdomain `api.` or path `/api/`.
Always HTTPS. Never transmit data over unencrypted connections.

## Resource Naming

### Rules
- Use nouns, never verbs: `GET /users` not `GET /getUsers`
- Always plural: `/users`, `/projects`, `/invoices`
- Lowercase with hyphens: `/managed-devices` not `/managedDevices`
- No file extensions: use `Content-Type` header, not `/users.json`
- No trailing slashes: `/users` not `/users/`

### Resource Hierarchy
```
GET    /v1/users                    — list users
POST   /v1/users                    — create user
GET    /v1/users/{id}               — get user
PUT    /v1/users/{id}               — full update user
PATCH  /v1/users/{id}               — partial update user
DELETE /v1/users/{id}               — delete user
```

### Nested Resources (max 2 levels deep)
```
GET    /v1/projects/{id}/tasks      — list tasks in project
POST   /v1/projects/{id}/tasks      — create task in project
GET    /v1/tasks/{id}               — get task directly (not nested)
```

Avoid deep nesting: `/users/123/projects/456/tasks/789` is too deep.
Flatten: use `/tasks/789` with query param `?project_id=456` instead.

### Non-CRUD Actions
Use sub-resources for state changes:
```
POST   /v1/orders/{id}/cancel       — cancel an order
POST   /v1/users/{id}/verify-email  — trigger email verification
POST   /v1/reports/{id}/export      — trigger report export
```

## HTTP Methods

| Method | Purpose | Idempotent | Safe |
|---|---|---|---|
| GET | Read resource(s) | Yes | Yes |
| POST | Create resource | No | No |
| PUT | Full replace resource | Yes | No |
| PATCH | Partial update resource | Yes | No |
| DELETE | Remove resource | Yes | No |

Rules:
- GET never modifies data
- POST creates new resources, returns 201 + Location header
- PUT replaces entire resource (send all fields)
- PATCH updates partial resource (send only changed fields)
- DELETE returns 204 No Content on success
- Design for idempotency: retries should not create duplicates

## HTTP Status Codes

### Success
```
200 OK              — successful GET, PUT, PATCH
201 Created         — successful POST (include Location header)
204 No Content      — successful DELETE
```

### Client Errors
```
400 Bad Request     — validation error, malformed request
401 Unauthorized    — missing or invalid authentication
403 Forbidden       — authenticated but no permission
404 Not Found       — resource doesn't exist
409 Conflict        — duplicate resource, state conflict
422 Unprocessable   — valid JSON but business logic error
429 Too Many Reqs   — rate limit exceeded
```

### Server Errors
```
500 Internal Error  — unexpected server failure
503 Service Unavail — maintenance, overload
```

## Error Response Format

Consistent shape for ALL errors:

```json
{
  "error": {
    "code": "validation_error",
    "message": "Email is required",
    "details": [
      {
        "field": "email",
        "message": "This field is required",
        "code": "required"
      }
    ],
    "request_id": "req_abc123"
  }
}
```

Rules:
- Always include machine-readable `code` and human-readable `message`
- Include `request_id` for debugging (correlate with server logs)
- For validation: return ALL field errors at once, not one at a time
- Never expose stack traces, internal paths, or DB details in errors

## Versioning

Use URL path versioning (simplest, most visible):

```
/v1/users
/v2/users
```

Rules:
- Version from day one
- New version only for breaking changes (removed fields, type changes, restructured responses)
- Non-breaking additions (new optional fields) don't require new version
- Maintain old version for minimum 6-12 months after new version
- Communicate deprecation in headers: `Deprecated: true` + `X-API-Warn` message
- Semantic versioning for internal tracking: MAJOR.MINOR.PATCH

## Pagination

Never return unbounded lists. Always paginate.

### Cursor-Based (recommended for large/changing datasets)
```
GET /v1/users?limit=20&cursor=eyJpZCI6MTIzfQ

Response:
{
  "data": [...],
  "pagination": {
    "next_cursor": "eyJpZCI6MTQzfQ",
    "has_more": true
  }
}
```

Pros: consistent results even when data changes between pages.
Use when: large tables, real-time data, infinite scroll UIs.

### Offset-Based (simpler, for small/stable datasets)
```
GET /v1/users?limit=20&offset=40

Response:
{
  "data": [...],
  "pagination": {
    "total": 287,
    "limit": 20,
    "offset": 40,
    "total_pages": 15
  }
}
```

Cons: can miss/duplicate items if data changes between pages.
Use when: admin panels, dashboards, small collections.

### Defaults and Limits
- Default `limit`: 20
- Max `limit`: 100 (prevent abuse)
- Always include pagination metadata in response

## Filtering, Sorting, Searching

Use query parameters on collection endpoints:

```
GET /v1/users?status=active&role=admin        — filter
GET /v1/users?sort=-created_at                 — sort (- = descending)
GET /v1/users?search=john                      — full text search
GET /v1/users?fields=id,name,email             — field selection
```

Rules:
- Filter by exact match: `?status=active`
- Multiple values: `?status=active,suspended` or `?status[]=active&status[]=suspended`
- Date ranges: `?created_after=2025-01-01&created_before=2025-06-01`
- Sort descending with `-` prefix: `?sort=-created_at`
- Multiple sorts: `?sort=-created_at,name`
- Field selection reduces payload: `?fields=id,name,email`

## Authentication

### Recommended: Bearer Token (JWT or opaque)
```
Authorization: Bearer <token>
```

### API Keys (for server-to-server)
```
Authorization: Bearer sk_live_abc123
```
Or custom header: `X-API-Key: sk_live_abc123`

### Rules
- Always over HTTPS
- Tokens in `Authorization` header, never in URL query params
- Short-lived access tokens (15-60 min) + long-lived refresh tokens
- API keys: prefix with `sk_live_` (production) / `sk_test_` (test)
- Rate limit by API key or user, not just IP
- Return 401 for invalid/expired tokens, 403 for insufficient permissions

## Rate Limiting

Include rate limit info in response headers:
```
X-RateLimit-Limit: 100
X-RateLimit-Remaining: 67
X-RateLimit-Reset: 1640995200
```

Return 429 when exceeded with `Retry-After` header.

Typical limits for SaaS API:
- Free tier: 60 requests/minute
- Paid tier: 600 requests/minute
- Enterprise: custom limits

## Request/Response Conventions

### JSON Everywhere
- Request body: JSON with `Content-Type: application/json`
- Response body: JSON
- Field names: `snake_case` (consistent with database layer)
- Dates: ISO 8601 format `2025-01-15T14:30:00Z` (UTC always)
- Money: integer cents or string with fixed precision, never float
- IDs: string UUIDs `"id": "550e8400-e29b-41d4-a716-446655440000"`
- Booleans: `true`/`false`, never `"true"`/`0`/`1`
- Null: explicit `null` for missing optional fields, omit field for default

### Envelope Pattern
Wrap responses in standard envelope:

```json
{
  "data": { ... },
  "meta": {
    "request_id": "req_abc123",
    "timestamp": "2025-01-15T14:30:00Z"
  }
}
```

For collections:
```json
{
  "data": [ ... ],
  "pagination": { ... },
  "meta": { ... }
}
```

## SaaS-Specific Patterns

### Tenant Context
For multi-tenant APIs, tenant is determined by:
1. JWT claim (preferred): token includes `tenant_id`
2. Subdomain: `acme.api.example.com`
3. Header: `X-Tenant-ID: uuid`

Never pass tenant_id as path parameter — it's authentication context.

### Webhook Design
For outgoing webhooks (notifying integrations):
```json
{
  "id": "evt_abc123",
  "type": "invoice.paid",
  "created_at": "2025-01-15T14:30:00Z",
  "data": {
    "object": { ... }
  }
}
```

Rules:
- Include signature header for verification (HMAC-SHA256)
- Retry with exponential backoff (1s, 5s, 30s, 5m, 30m)
- Allow webhook URL configuration per tenant
- Log all webhook deliveries with response status

## Anti-Patterns

- Verbs in URL paths (`/getUser`, `/deleteProject`)
- Singular resource names (`/user` instead of `/users`)
- camelCase in URLs (`/managedDevices` instead of `/managed-devices`)
- Exposing database internals (table names, auto-increment IDs)
- Returning 200 for errors with error in body
- Unbounded list endpoints with no pagination
- Breaking changes without version bump
- Sensitive data in URL query parameters
- Different error formats across endpoints
- N+1 API calls — offer batch endpoints or field expansion
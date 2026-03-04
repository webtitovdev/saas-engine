---
document: api-reference
phase: 6-architecture
type: snapshot
status: empty
created_by: backend-developer
depends_on: [technical-architecture, data-model, user-flows]
feeds_into: [integrations-doc]
---

# API Reference

## Endpoint List

> TODO: All API endpoints.
> | Method | Path | Description | Auth | Rate Limit |
> Group by resource: /auth/*, /users/*, /projects/*, /billing/*, etc.
> If using Server Actions (Next.js) instead of REST: list all server actions with same detail level.

## Request/Response Schemas

> TODO: JSON examples for each endpoint.
> For each endpoint:
> ```
> ### POST /api/projects
> **Description**: Create a new project
> **Auth**: Required (Bearer token)
>
> **Request Body**:
> {
>   "name": "string (required, 1-100 chars)",
>   "description": "string (optional, max 500 chars)"
> }
>
> **Response 201**:
> {
>   "id": "uuid",
>   "name": "string",
>   "description": "string",
>   "created_at": "ISO 8601",
>   "owner_id": "uuid"
> }
>
> **Error 422**:
> {
>   "error": "validation_error",
>   "message": "Name is required",
>   "details": [{"field": "name", "code": "required"}]
> }
> ```

## Error Codes

> TODO: Standard error format and codes.
> Standard envelope:
> ```json
> { "error": "error_code", "message": "Human-readable", "details": [] }
> ```
> | Code | HTTP Status | Description |
> Common: validation_error (422), not_found (404), unauthorized (401),
> forbidden (403), rate_limited (429), server_error (500).

## Rate Limiting

> TODO: Rate limit configuration.
> | Endpoint Group | Limit | Window | Response on Exceed |
> Include: general API, auth endpoints, upload endpoints.
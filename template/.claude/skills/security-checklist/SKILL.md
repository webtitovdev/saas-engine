---
name: security-checklist
description: SaaS security checklist based on OWASP Top 10. Authentication, authorization, data protection, API security, headers, secrets. Reference for security-privacy-doc and dev-conventions docs.
user-invocable: false
---

# Security Checklist

Reference for agents filling security-privacy-doc, dev-conventions (security section), and technical-architecture (security section) documents.

**See also**: api-design (API auth, rate limiting), frontend-architecture (session cookies, auth middleware), database-design (RLS, tenant isolation).

67% of SaaS security incidents in 2025 traced to misconfigurations — not sophisticated attacks. Every item below maps to a real attack vector.

## Priority Levels

- **CRITICAL** — must have before handling any customer data
- **IMPORTANT** — required before scaling beyond early adopters or enterprise sales
- **RECOMMENDED** — best practice for mature SaaS products

## 1. Authentication (CRITICAL)

```
□ Passwords: minimum 8 characters, no max limit, check against breached password lists
□ Password hashing: bcrypt (cost ≥ 12) or Argon2id — NEVER MD5, SHA1, or plaintext
□ Multi-factor authentication (MFA): offer for all users, require for admins
□ OAuth 2.0 + OIDC for third-party authentication (Google, GitHub SSO)
□ Session tokens: HTTP-only, Secure, SameSite=Lax cookies — NEVER in localStorage
□ Session timeout: inactivity timeout (30 min for sensitive apps, 24h for low-risk)
□ Generate new session ID on login (prevent session fixation)
□ Logout: fully terminate session server-side, clear cookies
□ Rate limit login attempts: max 5 failures per account per 15 minutes
□ Account lockout: temporary lockout after repeated failures, notify user via email
□ Password reset: time-limited token (1 hour), single-use, don't reveal if email exists
```

## 2. Authorization (CRITICAL)

```
□ Role-Based Access Control (RBAC): define roles (owner, admin, member, viewer)
□ Enforce authorization server-side on EVERY request — never trust client-side checks
□ Tenant isolation: every DB query filters by tenant_id, verify ownership server-side
□ Principle of least privilege: users get minimum permissions needed
□ Protect all API endpoints: no endpoint should be accessible without auth unless intentionally public
□ Verify resource ownership: GET /projects/{id} must check user belongs to that tenant
□ Admin actions: require re-authentication for destructive operations (delete account, change email)
□ Row-Level Security (RLS) in PostgreSQL as defense-in-depth layer
```

## 3. Input Validation (CRITICAL)

```
□ Validate ALL user input server-side (never rely on client-side only)
□ Use allowlist validation (define what IS allowed, not what is blocked)
□ Parameterized queries for ALL database operations (ORMs like Prisma/Drizzle handle this)
□ NEVER concatenate user input into SQL, HTML, or shell commands
□ Validate data types, lengths, ranges, formats on every input
□ Sanitize output: escape HTML when rendering user content (prevent XSS)
□ File uploads: validate file type by content (not just extension), limit size, store outside webroot
□ Use validation libraries: Zod (TypeScript), Joi, or Yup for schema validation
```

## 4. API Security (CRITICAL)

```
□ Authenticate every API endpoint (except explicitly public ones)
□ Rate limiting per user/tenant (not just IP) — prevent abuse
□ Input validation on all request bodies and parameters
□ Return consistent error format — never expose stack traces or internal details
□ Validate Content-Type header on all requests
□ CORS: restrict allowed origins to your domains only
□ API keys: prefix with environment (sk_live_, sk_test_), never expose in client code
□ Webhook endpoints: verify signatures (HMAC-SHA256) before processing
□ Request size limits: reject oversized payloads (default max 1MB body)
□ Pagination: always enforce max page size to prevent data dumping
```

## 5. Data Protection (CRITICAL)

```
□ HTTPS everywhere — no HTTP, ever (HSTS header to enforce)
□ TLS 1.2 minimum, prefer TLS 1.3
□ Encrypt sensitive data at rest (AES-256)
□ Database encryption: enable at-rest encryption on managed databases
□ Never store secrets in code or version control
□ Secrets management: use environment variables or vault (Doppler, AWS Secrets Manager, Infisical)
□ PII handling: identify what personal data you collect, document it, minimize collection
□ Backups: encrypted, stored in different region, tested restore process
□ Data retention policy: define how long data is kept, auto-delete when expired
□ Never log secrets, passwords, tokens, or full credit card numbers
```

## 6. HTTP Security Headers (IMPORTANT)

```
□ Strict-Transport-Security: max-age=31536000; includeSubDomains
□ Content-Security-Policy: default-src 'self'; script-src 'self'
□ X-Content-Type-Options: nosniff
□ X-Frame-Options: DENY (or SAMEORIGIN if needed)
□ Referrer-Policy: strict-origin-when-cross-origin
□ Permissions-Policy: camera=(), microphone=(), geolocation=()
□ X-XSS-Protection: 0 (modern browsers, rely on CSP instead)
```

Set these in Next.js `next.config.js` headers section or middleware.

## 7. Dependency Security (IMPORTANT)

```
□ Audit dependencies regularly: npm audit
□ Automated dependency updates: Dependabot or Renovate Bot
□ Pin dependency versions in lockfile (package-lock.json)
□ Review changelogs before updating major versions
□ Minimize dependencies: fewer deps = smaller attack surface
□ Check for known vulnerabilities: Snyk, Socket.dev, or GitHub security alerts
□ Never use deprecated or unmaintained packages in production
```

## 8. Logging and Monitoring (IMPORTANT)

```
□ Log all authentication events (login, logout, failed attempts, password changes)
□ Log all authorization failures (access denied events)
□ Log admin actions (user management, settings changes, data exports)
□ Structured JSON logs with: timestamp, level, user_id, tenant_id, request_id, action
□ Centralized logging: aggregate logs in one place (Axiom, Datadog, ELK)
□ Alerting on suspicious patterns: multiple failed logins, unusual data access
□ Never log sensitive data (passwords, tokens, PII, credit cards)
□ Log retention: minimum 90 days, 1 year for compliance
□ Error tracking: Sentry for runtime errors with context
```

## 9. Infrastructure Security (IMPORTANT)

```
□ Firewall: restrict database access to application servers only
□ No direct database access from internet — always through API layer
□ SSH keys only, no password authentication for servers
□ Keep systems updated: OS patches, runtime updates, framework updates
□ Separate environments: dev, staging, production — no shared credentials
□ Container scanning: scan Docker images for vulnerabilities
□ Network segmentation: isolate database from public-facing services
□ Automated backups with tested restore procedure
```

## 10. Privacy and Compliance (IMPORTANT)

```
□ Privacy policy: clearly state what data you collect, why, how long
□ Cookie consent: implement cookie banner for EU users (GDPR)
□ Data processing agreement (DPA): required for B2B with EU customers
□ Right to deletion: ability to delete all user data on request
□ Data export: ability to export user data in machine-readable format
□ Breach notification: plan for notifying users within 72 hours (GDPR requirement)
□ SOC 2 Type II: start preparing 6+ months before enterprise sales need it
```

### Compliance by Market

| Regulation | When Required | Key Requirements |
|---|---|---|
| GDPR | Any EU user data | Consent, right to delete, DPA, breach notification |
| CCPA/CPRA | California users | Disclosure, opt-out of sale, right to delete |
| SOC 2 | Enterprise B2B sales | Security controls audit, annual renewal |
| HIPAA | Health data (US) | Encryption, access controls, BAA, audit logs |
| PCI DSS | Payment card data | Use Stripe/Paddle to avoid most PCI scope |

## 11. Secure Development (RECOMMENDED)

```
□ Code review: every PR reviewed by at least one other developer
□ Security scanning in CI/CD: SAST (static analysis) on every build
□ Secret scanning: prevent committing secrets (git-secrets, gitleaks, or GitHub secret scanning)
□ Threat modeling: identify attack surfaces before building (STRIDE or OWASP Threat Dragon)
□ Security-focused testing: test for auth bypass, injection, IDOR in addition to functional tests
□ Quarterly security review: audit checklist items, update as needed
□ Incident response plan: documented steps for handling a security incident
```

## OWASP Top 10 Quick Reference

| # | Risk | Prevention |
|---|---|---|
| A01 | Broken Access Control | Server-side auth on every request, RBAC, tenant isolation |
| A02 | Cryptographic Failures | TLS everywhere, bcrypt/Argon2, encrypt at rest |
| A03 | Injection | Parameterized queries, input validation, CSP headers |
| A04 | Insecure Design | Threat modeling, security requirements in specs |
| A05 | Security Misconfiguration | Security headers, disable defaults, automate config |
| A06 | Vulnerable Components | Dependency scanning, automated updates, audit |
| A07 | Authentication Failures | MFA, rate limiting, secure session management |
| A08 | Software & Data Integrity | Signed updates, CI/CD pipeline security, lockfiles |
| A09 | Logging & Monitoring Failures | Centralized logging, alerting, audit trails |
| A10 | Server-Side Request Forgery | Validate URLs, allowlist destinations, no raw user URLs |

## Implementation Order

For a new SaaS project, implement security in this order:

```
Phase 1 (Before any user data):
  → Authentication (section 1)
  → Authorization (section 2)
  → Input validation (section 3)
  → HTTPS + security headers (sections 5, 6)

Phase 2 (Before public launch):
  → API security (section 4)
  → Dependency scanning (section 7)
  → Logging (section 8)
  → Privacy policy + cookie consent (section 10)

Phase 3 (Before enterprise sales):
  → Infrastructure hardening (section 9)
  → SOC 2 preparation (section 10)
  → Secure development practices (section 11)
  → Incident response plan (section 11)
```
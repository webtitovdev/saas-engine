---
document: deploy-guide
phase: 6-architecture
type: snapshot
status: empty
created_by: devops
depends_on: [technical-architecture, services-vendors-registry]
feeds_into: []
---

# Deployment Guide

## Environments

> TODO: Configuration for each environment.
> | Environment | URL | Purpose | Deploy Trigger | Notes |
> - **Local**: localhost:3000 — development
> - **Preview**: auto-generated URL — PR previews
> - **Staging**: staging.example.com — pre-production testing
> - **Production**: example.com — live

## Deploy Process

> TODO: Step-by-step deployment.
> **Automatic (CI/CD):**
> 1. Push to main → CI runs tests → deploy to production
> 2. Push to PR branch → CI runs tests → deploy preview
>
> **Manual (first-time setup):**
> 1. Create hosting account
> 2. Connect repository
> 3. Set environment variables
> 4. Configure custom domain
> 5. Enable SSL
> 6. Run initial database migration
> 7. Seed production data
> 8. Verify deployment

## Environment Variables

> TODO: All required env vars (NO actual secrets).
> | Variable | Description | Required | Example |
> Group by: database, auth, email, storage, analytics, third-party APIs.

## Domain & DNS

> TODO: Domain configuration.
> - Primary domain and registrar
> - DNS records needed (A, CNAME, TXT for verification)
> - SSL: auto (Let's Encrypt) or manual
> - Subdomains: api.*, docs.*, app.*
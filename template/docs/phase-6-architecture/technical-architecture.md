---
document: technical-architecture
phase: 6-architecture
type: snapshot
status: empty
created_by: tech-architect
depends_on: [prd, user-flows, pages-screens-map, design-system]
feeds_into: [frontend-architecture, data-model, api-reference, dev-conventions, deploy-guide, services-vendors-registry, security-privacy-doc, infrastructure-plan]
---

# Technical Architecture

## System Overview

> TODO: High-level architecture diagram.
> Use mermaid or ASCII art showing: client, server, database, external services, CDN.
> ```mermaid
> graph LR
>   Client[Frontend SPA] --> API[API Server]
>   API --> DB[(Database)]
>   API --> Auth[Auth Provider]
>   API --> Storage[File Storage]
>   API --> Email[Email Service]
>   Client --> CDN[Static Assets CDN]
> ```

## Tech Stack

> TODO: All technologies with versions.
> | Layer | Technology | Version | Rationale |
> Cover: language, framework (frontend), framework (backend), database, ORM,
> auth provider, hosting, CDN, email service, monitoring, CI/CD.

## Project Structure

> TODO: Folder layout with explanations.
> ```
> src/
> ├── app/           # Next.js app router pages
> ├── components/    # Reusable UI components
> │   ├── ui/        # Design system primitives
> │   └── features/  # Feature-specific components
> ├── lib/           # Shared utilities and configs
> ├── server/        # Server-side logic
> │   ├── actions/   # Server actions
> │   ├── db/        # Database schema and queries
> │   └── services/  # Business logic
> ├── types/         # TypeScript type definitions
> └── styles/        # Global styles
> ```
> Explain naming conventions and import rules.

## Authentication & Authorization

> TODO: Auth strategy.
> - **Auth provider**: [Supabase Auth / Clerk / Auth.js / custom]
> - **Auth methods**: email/password, OAuth (which providers), magic link
> - **Session management**: JWT / cookie / token refresh strategy
> - **Role model**: roles and permissions matrix
> | Role | Can View | Can Edit | Can Delete | Can Admin |

## Key Technical Decisions

> TODO: | Decision | Options Considered | Chosen | Rationale |
> Include decisions on: SSR vs SPA, database choice, hosting platform, auth provider,
> state management, styling approach, testing framework.
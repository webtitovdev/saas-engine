---
document: dev-conventions
phase: 6-architecture
type: frozen
status: empty
created_by: tech-architect
depends_on: [technical-architecture]
feeds_into: []
---

# Development Conventions

## Code Style

> TODO: Linting and formatting rules.
> - **Linter**: ESLint config (which preset/plugins)
> - **Formatter**: Prettier config (print width, tabs/spaces, semicolons)
> - **TypeScript**: strict mode settings, type vs interface preference
> - **Naming**: camelCase for variables, PascalCase for components, UPPER_SNAKE for constants, snake_case for DB
> - **Imports**: order (external → internal → relative), no barrel exports unless specified

## Git Workflow

> TODO: Branch naming and commit conventions.
> - **Branch naming**: `{type}/{ticket-id}-{short-description}` (e.g., `feat/PRJ-42-add-billing`)
> - **Types**: feat, fix, refactor, docs, test, chore
> - **Commit format**: Conventional Commits — `{type}({scope}): {message}`
> - **PR process**: draft → ready → review → squash merge
> - **Protected branches**: main (require PR + 1 approval), develop (require PR)

## File Naming

> TODO: Naming conventions by file type.
> - Components: `PascalCase.tsx` (e.g., `UserProfile.tsx`)
> - Utilities: `camelCase.ts` (e.g., `formatDate.ts`)
> - Types: `camelCase.types.ts` (e.g., `user.types.ts`)
> - Server actions: `camelCase.action.ts` (e.g., `createProject.action.ts`)
> - Database: `snake_case` (e.g., `user_profiles`)
> - Test files: `*.test.ts` or `*.spec.ts` colocated with source

## Testing Strategy

> TODO: What to test and how.
> - **Unit tests**: pure functions, utilities, business logic — vitest
> - **Integration tests**: API endpoints, database queries — vitest + test DB
> - **E2E tests**: critical user flows (signup, core action, billing) — Playwright
> - **Coverage targets**: 80% for business logic, E2E for all critical paths
> - **Test data**: factories/fixtures strategy
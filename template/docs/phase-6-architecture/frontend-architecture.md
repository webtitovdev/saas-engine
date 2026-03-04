---
document: frontend-architecture
phase: 6-architecture
type: snapshot
status: empty
created_by: frontend-developer
depends_on: [technical-architecture, pages-screens-map, design-system, ui-ux-specs]
feeds_into: []
---

# Frontend Architecture

## Folder Structure

> TODO: Complete `src/` directory tree with App Router route groups.
> Include: app/ (with route groups), components/ (ui, layout, common), features/, lib/, hooks/, services/, stores/, types/, config/.
> Every folder should have a one-line explanation of its purpose.

## Component Organization

> TODO: Define where each type of component lives.
> Categories: UI primitives (components/ui/), Layout (components/layout/), Common (components/common/), Feature (features/{name}/components/), Route (_components/ inside route).
> Rules for when to create a new component vs reuse existing.

## Server vs Client Component Strategy

> TODO: Define 'use client' boundary rules.
> Which pages/components are Server Components (default) vs Client Components.
> Decision criteria: if it needs hooks/state/events → Client. Everything else → Server.
> List specific components and their classification.

## State Management

> TODO: Concrete tool per state type.
> | State Type | Tool | When |
> | Server state | React Query / SWR | Fetched from API |
> | Client UI | Zustand | Global UI (modals, sidebar) |
> | Form | React Hook Form + Zod | Form inputs |
> | URL | nuqs / useSearchParams | Filters, pagination |

## Data Fetching Patterns

> TODO: Define patterns with code examples.
> Server Components: direct DB/API calls in component.
> Client Components: React Query with queryKey conventions.
> Mutations: Server Actions with Zod validation.
> Include actual code snippets showing each pattern.

## Rendering Strategy

> TODO: Per route group rendering decisions.
> | Route Group | Rendering | Reason |
> | (marketing) | SSG / ISR | SEO, fast loads |
> | (auth) | SSR | Security |
> | (dashboard) | SSR | Fresh data |
> Specify revalidation times for ISR pages.

## Authentication Flow on Frontend

> TODO: Middleware.ts behavior.
> Protected routes: redirect unauthenticated → /login.
> Auth routes: redirect authenticated → /dashboard.
> Session handling: HTTP-only cookies, token refresh.
> Tenant extraction from session.

## Route Map

> TODO: Map every URL from pages-screens-map to file path.
> | URL | File Path | Route Group | Rendering |
> | / | src/app/(marketing)/page.tsx | marketing | SSG |
> | /dashboard | src/app/(dashboard)/dashboard/page.tsx | dashboard | SSR |
> Include loading.tsx and error.tsx for each route.

## Performance Rules

> TODO: Concrete performance patterns.
> Dynamic imports: which components to lazy-load (charts, editors, modals).
> Image optimization: next/image usage rules.
> Font loading: next/font configuration.
> Bundle analysis: @next/bundle-analyzer setup.
> Core Web Vitals targets: LCP < 2.5s, FID < 100ms, CLS < 0.1.

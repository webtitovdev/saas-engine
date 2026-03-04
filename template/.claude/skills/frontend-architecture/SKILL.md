---
name: frontend-architecture
description: SaaS frontend architecture with Next.js. Folder structure, components, state management, rendering, tech stack. Reference for technical-architecture and dev-conventions docs.
user-invocable: false
---

# Frontend Architecture Patterns

Reference for agents filling technical-architecture (frontend section) and dev-conventions documents.

**See also**: security-checklist (auth security, session management, XSS prevention), api-design (API auth patterns), design-system-patterns (component architecture).

## Recommended SaaS Tech Stack

```
Framework:    Next.js (App Router)
Language:     TypeScript (strict mode)
Styling:      Tailwind CSS
UI Library:   shadcn/ui (component primitives)
State:        Zustand (client state) + React Query / SWR (server state)
ORM:          Drizzle or Prisma (if full-stack Next.js)
Auth:         Auth.js (NextAuth) or Clerk or Supabase Auth
Payments:     Stripe
Deployment:   Vercel or AWS (with Docker)
```

This stack covers 90% of SaaS needs. Deviate only with strong justification.

## Folder Structure (Next.js App Router)

```
src/
├── app/                    # Routes (App Router)
│   ├── (marketing)/        # Route group: public pages
│   │   ├── page.tsx        # Landing page (/)
│   │   ├── pricing/
│   │   │   └── page.tsx
│   │   └── layout.tsx      # Marketing layout (nav, footer)
│   ├── (auth)/             # Route group: auth pages
│   │   ├── login/
│   │   │   └── page.tsx
│   │   ├── signup/
│   │   │   └── page.tsx
│   │   └── layout.tsx      # Auth layout (centered card)
│   ├── (dashboard)/        # Route group: authenticated app
│   │   ├── dashboard/
│   │   │   └── page.tsx
│   │   ├── settings/
│   │   │   ├── page.tsx
│   │   │   ├── team/
│   │   │   │   └── page.tsx
│   │   │   └── billing/
│   │   │       └── page.tsx
│   │   └── layout.tsx      # Dashboard layout (sidebar, header)
│   ├── api/                # API routes (Route Handlers)
│   │   ├── webhooks/
│   │   │   └── stripe/
│   │   │       └── route.ts
│   │   └── v1/
│   │       └── users/
│   │           └── route.ts
│   ├── layout.tsx          # Root layout
│   └── globals.css
├── components/
│   ├── ui/                 # Shared UI primitives (Button, Input, Modal...)
│   ├── layout/             # Layout components (Sidebar, Header, Footer)
│   └── common/             # Shared business components (UserAvatar, PlanBadge)
├── features/               # Feature modules (domain logic)
│   ├── auth/
│   │   ├── components/     # Feature-specific components
│   │   ├── hooks/          # Feature-specific hooks
│   │   ├── actions/        # Server Actions
│   │   └── types.ts
│   ├── billing/
│   ├── projects/
│   └── settings/
├── lib/                    # Core utilities and configurations
│   ├── db.ts               # Database client
│   ├── auth.ts             # Auth configuration
│   ├── stripe.ts           # Stripe client
│   └── utils.ts            # Generic helpers
├── hooks/                  # Shared custom hooks
├── services/               # API client functions
│   ├── api.ts              # Base API client (fetch wrapper)
│   └── users.ts            # User API calls
├── stores/                 # Zustand stores (client state)
├── types/                  # Shared TypeScript types
│   ├── api.ts
│   └── database.ts
├── config/                 # App configuration constants
│   ├── site.ts             # Site metadata
│   ├── navigation.ts       # Nav links
│   └── plans.ts            # Pricing plans
└── middleware.ts            # Next.js middleware (auth, redirects)
```

### Key Principles

- **Route groups** `(marketing)`, `(auth)`, `(dashboard)` — different layouts, no URL impact
- **Feature modules** `features/` — each feature owns its components, hooks, actions, types
- **Co-location**: route-specific components go in `_components/` inside route folder
- **Shared UI** in `components/ui/` — never duplicated across features
- **Services layer** — all API calls in `services/`, never directly in components
- **No barrel exports** in large projects (causes bundle size issues)

## Component Organization

### Component Categories

```
UI Primitives (components/ui/)
  → Button, Input, Select, Modal, Toast, Badge, Card
  → Pure presentational, no business logic
  → Inspired by shadcn/ui pattern

Layout Components (components/layout/)
  → Sidebar, Header, Footer, PageContainer
  → Structural, position and composition only

Common Components (components/common/)
  → UserAvatar, PlanBadge, EmptyState, LoadingSpinner
  → Reusable across features, may have light business logic

Feature Components (features/{name}/components/)
  → ProjectCard, InvoiceTable, SettingsForm
  → Domain-specific, only used within that feature
  → Co-located with feature logic

Route Components (app/{route}/_components/)
  → HeroSection, PricingTable (for specific page)
  → Used only on that page
```

### Rules
- Components are functions, not classes
- One component per file (except small related components)
- Export component as default from file
- Props typed with interface, not inline type
- Server Components by default, add `'use client'` only when needed
- Never put API calls or data fetching in client components

## State Management

### Decision Matrix

| State Type | Solution | When |
|---|---|---|
| Server state (API data) | React Query / SWR | Fetched from API, cached, revalidated |
| Client UI state | Zustand | Global UI (modals, sidebar, theme) |
| Form state | React Hook Form + Zod | Form inputs, validation |
| URL state | nuqs or useSearchParams | Filters, pagination, tabs |
| Server-only state | React Server Components | Data that never changes on client |

### Rules
- Server Components fetch data directly (no hooks, no state)
- Client Components use React Query for server data
- Never use Redux for new SaaS projects (too much boilerplate)
- Context API only for shallow, infrequent updates (theme, locale)
- Zustand for genuinely global client state (max 2-3 stores)
- URL is the best state manager for shareable state (filters, search, pagination)

## Rendering Strategy

### When to Use Each

| Rendering | Use For | Next.js |
|---|---|---|
| SSG (Static) | Marketing pages, docs, blog | `generateStaticParams()` |
| SSR (Server) | Dashboard, authenticated pages | Default in App Router |
| ISR (Incremental) | Blog, pricing (changes rarely) | `revalidate: 3600` |
| Client-side | Interactive widgets, real-time | `'use client'` components |

### Rules
- Marketing pages: SSG or ISR (fast, SEO-friendly)
- Dashboard: SSR with Server Components (always fresh data)
- Forms and interactive UI: Client Components
- Minimize `'use client'` surface — push it down to leaf components
- Use Server Actions for form mutations (no API route needed)

## Authentication Pattern

```
middleware.ts
  → Check session on every request
  → Redirect unauthenticated users from /dashboard/* to /login
  → Redirect authenticated users from /login, /signup to /dashboard
  → Extract tenant from session, set in headers

app/(dashboard)/layout.tsx
  → Server Component: verify session, fetch user
  → Pass user to children via props or context
  → Render sidebar with user info and nav
```

- Session token in HTTP-only cookie (not localStorage)
- Never trust client-side tenant validation — always verify server-side
- Middleware handles auth redirects before page renders

## Data Fetching Pattern

### Server Components (preferred)
```tsx
// app/(dashboard)/projects/page.tsx
export default async function ProjectsPage() {
  const projects = await db.projects.findMany({
    where: { tenantId: getCurrentTenantId() }
  });
  return <ProjectList projects={projects} />;
}
```

### Client Components (when interactivity needed)
```tsx
'use client';
import { useQuery } from '@tanstack/react-query';
import { getProjects } from '@/services/projects';

export function ProjectList() {
  const { data, isLoading } = useQuery({
    queryKey: ['projects'],
    queryFn: getProjects,
  });
  // render with loading states
}
```

### Rules
- Server Components: fetch in component, no loading states needed (streaming)
- Client Components: always handle loading, error, empty states
- API client in `services/` — single place for all fetch calls
- Never fetch in useEffect (use React Query or SWR)
- Use `loading.tsx` and `error.tsx` for route-level states

## Performance Patterns

- Dynamic imports for heavy components: `const Chart = dynamic(() => import(...))`
- Image optimization: use `next/image` with proper width/height
- Font optimization: use `next/font` for self-hosting
- Bundle analysis: `@next/bundle-analyzer` to find bloat
- Cache aggressively: React Query default staleTime > 0
- Code splitting: App Router does this automatically per route
- Minimize client JS: keep `'use client'` boundaries small

## Anti-Patterns

- Putting `'use client'` at top of every component
- Fetching data with useEffect + fetch
- Using Redux for a new SaaS (unnecessary complexity)
- Prop drilling through 5+ levels (use Zustand or Context)
- API calls directly in components instead of services layer
- No TypeScript strict mode (catches bugs early)
- Mixing concerns: UI + data fetching + business logic in one component
- Not handling loading/error/empty states
- localStorage for auth tokens (use HTTP-only cookies)
- Giant client bundles: importing entire libraries when you need one function
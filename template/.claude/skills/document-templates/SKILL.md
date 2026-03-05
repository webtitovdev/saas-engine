---
name: document-templates
description: Standardized section structures for all 39 project documents. How to use templates when filling docs.
user-invocable: false
---

# Document Templates

Every document in `docs/` follows a template. Templates define the sections, their order, and what goes in each.
This skill is a reference index — agents read it to know what sections to include when filling a document.

## How Templates Work

1. Each document stub in `docs/` already contains the template with `> TODO` markers
2. When an agent fills a doc, it replaces each `> TODO` with actual content
3. Agents MUST NOT add sections not in the template (keep structure consistent)
4. Agents MUST NOT remove sections (even if they seem unnecessary — mark as "N/A" instead)
5. Agents CAN add subsections within a template section if more detail is needed

## Template Index By Phase

### Phase 1: Idea (3 docs)

**idea-brief** (frozen)
- Problem Statement — what pain exists, who feels it
- Proposed Solution — 1-paragraph elevator pitch
- Target User — persona description (who, role, context)
- Value Proposition — why this beats alternatives
- Initial Assumptions — testable beliefs about market/user
- Success Criteria — what "working" looks like (metrics)

**competitor-analysis** (snapshot)
- Direct Competitors — name, URL, positioning, pricing, strengths, weaknesses (table)
- Indirect Competitors — alternative solutions users employ today
- Feature Comparison Matrix — features × competitors grid
- Gaps and Opportunities — what competitors miss that we can own
- Competitive Positioning — where we sit in the landscape

**ip-registry** (log)
- Entry format: date, type (brand/domain/code), item, status, notes
- Tracks: domain names, brand names, trademarks, open-source licenses used

### Phase 2: Validation (3 docs)

**market-research** (snapshot)
- Market Size — TAM/SAM/SOM with reasoning
- Market Trends — 3-5 trends relevant to the product
- Regulatory Landscape — any compliance requirements
- Market Timing — why now is the right time

**customer-research** (snapshot)
- Interview Summaries — key quotes and patterns (anonymized)
- User Personas — 2-3 detailed personas with JTBD
- Pain Points Ranked — severity × frequency matrix
- Willingness to Pay — price sensitivity signals
- Acquisition Channels — where users hang out, how to reach them

**validation-verdict** (frozen)
- Go / No-Go Decision — explicit verdict with reasoning
- Evidence Summary — bullet list of supporting data from research
- Key Risks — top 3 risks with mitigation ideas
- Pivot Options — alternative directions if primary fails
- Next Steps — what to do if Go (proceed to Phase 3)

### Phase 3: Product (5 docs)

**prd** (snapshot)
- Product Overview — name, tagline, 1-paragraph description
- Problem & Solution — expanded from idea-brief
- Target Users — refined from customer-research
- User Stories — "As a [user], I want [action] so that [benefit]" format
- Feature List (MoSCoW) — Must/Should/Could/Won't table
- MVP Scope — explicit boundary of what's in v1
- Out of Scope — what's explicitly NOT in v1
- Success Metrics — KPIs with targets
- Constraints & Assumptions — technical, business, time

**user-flows** (snapshot)
- Core Flows — step-by-step for each critical path (signup, main action, billing)
- Edge Cases — what happens when things go wrong
- Flow Diagrams — ASCII or mermaid diagrams

**pages-screens-map** (snapshot)
- Page Inventory — table: page name, URL path, purpose, auth required?
- Navigation Structure — sitemap hierarchy
- Page Components — what's on each page (header, forms, tables, etc.)

**content-copy-doc** (snapshot)
- Brand Voice — tone, personality, do/don't examples
- Page Copy — headline, subhead, body, CTA for each page
- Microcopy — error messages, empty states, tooltips, button labels
- Email Templates — transactional emails (welcome, reset password, etc.)

**pricing-business-rules** (snapshot)
- Pricing Model — description of tiers/plans
- Plan Comparison — feature × plan matrix
- Business Rules — trial length, upgrade/downgrade logic, billing cycle
- Revenue Projections — simple model (users × price × conversion)

### Phase 4: Marketing (4 docs)

**marketing-strategy** (snapshot)
- Positioning Statement — [Product] is [category] for [audience] that [differentiator]
- Key Messages — 3 core messages with supporting points
- Channel Strategy — ranked channels with effort/impact assessment
- Launch Plan — pre-launch, launch day, post-launch timeline
- Budget Allocation — if applicable

**landing-page-copy** (snapshot)
- Hero Section — headline, subhead, CTA, hero image concept
- Problem Section — pain point articulation
- Solution Section — how product solves it
- Features Section — 3-4 features with descriptions
- Social Proof — testimonials, logos, metrics (real or planned)
- Pricing Section — plans display
- FAQ Section — 5-7 common questions
- Final CTA — closing argument and action

**content-plan** (snapshot)
- Content Calendar — 4-8 weeks of planned content
- Content Types — blog posts, social, email, video
- SEO Keywords — target keywords with search volume
- Distribution Plan — where each piece goes

**ad-creatives-brief** (snapshot)
- Campaign Objectives — awareness, signup, conversion
- Target Audiences — segment definitions for ad platforms
- Ad Formats — which platforms, which formats
- Copy Variants — 3-5 headline/body combinations per audience
- Visual Direction — mood, style, reference images

### Phase 5: Design (3 docs)

**design-system** (snapshot)
- Color Palette — primary, secondary, neutral, semantic colors with hex codes
- Typography — font families, sizes, weights, line heights
- Spacing System — base unit and scale
- Component Library — buttons, inputs, cards, modals, tables, navigation
- Icons — icon set choice and usage rules
- Responsive Breakpoints — mobile, tablet, desktop widths

**ui-ux-specs** (snapshot)
- Page Wireframes — layout description for each page
- Interaction Patterns — hover states, loading states, transitions
- Accessibility Requirements — WCAG level, specific accommodations
- Mobile-First Notes — what changes on mobile

**design-decisions-log** (log)
- Entry format: date, decision, alternatives considered, rationale, decided by

### Phase 6: Architecture (10 docs)

**technical-architecture** (snapshot)
- System Overview — high-level architecture diagram (ASCII/mermaid)
- Tech Stack — framework, language, database, hosting, services (with versions)
- Authentication & Authorization — strategy, provider, role model
- Key Technical Decisions — table: decision, options, chosen, rationale

**frontend-architecture** (snapshot)
- Folder Structure — complete `src/` tree with App Router route groups, features/, components/, lib/
- Component Organization — UI primitives vs layout vs common vs feature vs route components
- Server vs Client Strategy — which components are Server/Client, where 'use client' boundaries sit
- State Management — concrete tool per state type (server, client UI, form, URL)
- Data Fetching Patterns — Server Component fetching, React Query, server actions with examples
- Rendering Strategy — per route group: SSG (marketing), SSR (dashboard), ISR (blog/pricing)
- Auth Flow on Frontend — middleware.ts behavior, protected routes, session handling
- Route Map — every URL from pages-screens-map mapped to file path in src/app/
- Performance Rules — dynamic imports, image optimization, bundle splitting, font loading

**data-model** (snapshot)
- Entity Relationship Diagram — ASCII/mermaid ERD
- Table Definitions — table name, columns, types, constraints, indexes
- RLS Policies — row-level security rules per table
- Seed Data — initial data needed for the app to function

**api-reference** (snapshot)
- Endpoint List — table: method, path, description, auth required
- Request/Response Schemas — JSON examples for each endpoint
- Error Codes — standard error format and code list
- Rate Limiting — if applicable

**dev-conventions** (frozen)
- Code Style — linter config, naming conventions
- Git Workflow — branch naming, commit format, PR process
- File Naming — conventions for components, utils, types
- Testing Strategy — what to test, coverage targets

**deploy-guide** (snapshot)
- Environments — local, staging, production configs
- Deploy Process — step-by-step deployment instructions
- Environment Variables — list with descriptions (no actual secrets)
- Domain & DNS — domain config, SSL

**services-vendors-registry** (snapshot)
- Service Inventory — table: service, purpose, tier/plan, cost, account owner
- API Keys Needed — list of required credentials (no values)

**database-migrations-log** (log)
- Entry format: date, migration name, description, reversible?

**security-privacy-doc** (snapshot)
- Data Classification — what data is collected, sensitivity level
- Encryption — at rest, in transit strategy
- GDPR/Privacy — compliance checklist
- Incident Response — basic plan

**infrastructure-plan** (snapshot)
- Environments — local, staging, production with URLs and database config
- Hosting — provider choice, region, resource limits, upgrade path
- CI/CD Pipeline — checks, deploy trigger, preview deploys, migration strategy
- Monitoring Stack — tools table (error tracking, uptime, analytics, logs)
- Scaling Playbook — signal/threshold/action table, scaling stages
- Cost Projection — per-service cost at free tier, 1K users, 10K users
- DNS & Domain — registrar, DNS records, SSL, email DNS, callback URLs

### Phase 7: Growth (5 docs)

**growth-playbook** (snapshot)
- Growth Model — flywheel or funnel description
- Key Levers — what drives growth (acquisition, activation, retention, referral, revenue)
- Experiments Pipeline — current and planned growth experiments
- Metrics Framework — north star metric + supporting metrics

**metrics-dashboard** (tracker)
- KPI Table — metric, current value, target, trend, owner
- Updated weekly or as data comes in

**financial-tracker** (tracker)
- Revenue — MRR, ARR, churn, LTV
- Costs — hosting, services, marketing spend
- Runway — months of runway at current burn

**experiments-log** (log)
- Entry format: date, hypothesis, test, result, decision, learnings

**user-feedback-tracker** (tracker)
- Feedback Table — date, source, user, feedback, category, priority, status

### Phase 8: Support (3 docs)

**known-issues** (log)
- Entry format: date, issue, severity, status, workaround

**user-facing-docs-faq** (snapshot)
- Getting Started Guide — onboarding steps
- FAQ — categorized questions and answers
- Troubleshooting — common issues and fixes

**changelog** (log)
- Entry format: date, version, changes (added/changed/fixed/removed)

### Phase 9: Expansion (3 docs)

**roadmap** (snapshot)
- Now — current sprint/focus
- Next — next 1-2 months
- Later — 3-6 months
- Vision — 1+ year directional items

**new-feature-prd** (snapshot)
- Same structure as Phase 3 prd but scoped to a single feature

**integrations-doc** (snapshot)
- Integration List — table: service, purpose, API version, auth method
- Webhook Config — incoming/outgoing webhooks
- Third-Party SDKs — libraries used for integrations

## Anti-Patterns

```
❌ Inventing new sections not listed here — stick to the template
❌ Leaving sections empty without marking [N/A] — be explicit about what's skipped
❌ Mixing template structures across document types (e.g., log format in a snapshot doc)
❌ Skipping the metablock — every document must start with one
❌ Adding a "Notes" or "Miscellaneous" catch-all section — find the right section or skip it
```
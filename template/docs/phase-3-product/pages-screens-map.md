---
document: pages-screens-map
phase: 3-product
type: snapshot
status: empty
created_by: product-architect
depends_on: [prd, user-flows]
feeds_into: [content-copy-doc, design-system, ui-ux-specs, technical-architecture, frontend-architecture]
---

# Pages & Screens Map

## Page Inventory

> TODO: Every page/screen in the application.
> | # | Page Name | URL Path | Purpose | Auth Required? | Priority |
> Include: public pages, auth pages, app pages, admin pages.

## Navigation Structure

> TODO: Sitemap hierarchy.
> ```
> / (Landing)
> ├── /pricing
> ├── /login
> ├── /signup
> ├── /app (authenticated)
> │   ├── /app/dashboard
> │   ├── /app/[feature]
> │   ├── /app/settings
> │   │   ├── /app/settings/profile
> │   │   ├── /app/settings/billing
> │   │   └── /app/settings/team
> │   └── /app/admin (admin only)
> └── /docs
> ```

## Page Components

> TODO: For each page:
> - **Layout**: template (public, app, admin)
> - **Components**: header, sidebar, forms, tables, modals, CTAs
> - **Data needed**: API calls / data requirements
> - **Actions available**: what user can do
> - **Mobile considerations**: responsive changes
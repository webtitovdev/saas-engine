---
document: design-system
phase: 5-design
type: snapshot
status: empty
created_by: designer
depends_on: [prd, pages-screens-map, landing-page-copy]
feeds_into: [ui-ux-specs, technical-architecture, frontend-architecture]
---

# Design System

## Color Palette

> TODO: All colors with hex codes.
> - **Primary**: main brand color + hover/active variants
> - **Secondary**: accent color(s)
> - **Neutral**: gray scale (50-900)
> - **Semantic**: success (green), warning (yellow), error (red), info (blue)
> - **Background**: page bg, card bg, sidebar bg
> Include: dark mode variants if applicable.

## Typography

> TODO: Font families and scale.
> - **Heading font**: [family], weights used
> - **Body font**: [family], weights used
> - **Mono font**: [family] for code/data
> - **Type scale**: h1 through body-sm with size, weight, line-height, letter-spacing
> - **Font loading strategy**: system fonts, Google Fonts, or self-hosted

## Spacing System

> TODO: Base unit and scale.
> Base unit: [e.g., 4px]
> Scale: xs(4), sm(8), md(16), lg(24), xl(32), 2xl(48), 3xl(64)
> Usage rules: padding, margin, gap conventions.

## Component Library

> TODO: Core UI components.
> For each component: description, variants, sizes, states (default, hover, active, disabled, error).
> Minimum components:
> - Buttons (primary, secondary, ghost, destructive)
> - Inputs (text, textarea, select, checkbox, radio, toggle)
> - Cards (content card, pricing card, feature card)
> - Modals (dialog, confirmation, form modal)
> - Tables (data table with sort/filter)
> - Navigation (header, sidebar, breadcrumbs, tabs)
> - Feedback (toast, alert, badge, progress bar)

## Icons

> TODO: Icon set and usage rules.
> Set: [Lucide / Heroicons / Phosphor / custom]
> Sizes: [sm, md, lg] with px values
> Color rules: inherit text color, semantic colors for status.

## Responsive Breakpoints

> TODO: Screen size breakpoints.
> | Name | Min Width | Target Devices |
> Mobile-first approach: sm(640px), md(768px), lg(1024px), xl(1280px), 2xl(1536px).
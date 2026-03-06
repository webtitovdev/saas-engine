---
name: design-system-patterns
description: Design system structure, tokens, typography, color, spacing, component patterns. Reference for design-system and ui-ux-specs docs.
user-invocable: false
---

# Design System Patterns

Reference for agents filling design-system and ui-ux-specs documents. Covers token STRUCTURE and naming.

**See also**: modern-saas-design — visual quality standards, Tailwind/shadcn recipes, competitor design analysis. That skill covers visual QUALITY and concrete implementation patterns.

## Design Token Layers

Tokens are named values that store design decisions. Three layers:

```
Primitive Tokens  →  raw values (hex colors, px sizes)
Semantic Tokens   →  purpose-based references (color-text-error → red-600)
Component Tokens  →  specific to UI elements (button-bg → color-primary)
```

Rules:
- Components reference semantic tokens, never primitives directly
- Semantic tokens reference primitives
- Changing a primitive updates everything that references it
- Not everything needs a token — only repeated values across UI

Naming convention: `{category}-{property}-{variant}-{state}`
- `color-bg-primary` (category: color, property: bg, variant: primary)
- `color-text-error` (category: color, property: text, variant: error)
- `spacing-md` (category: spacing, variant: md)
- Avoid value-based names: `color-blue` breaks if blue changes to purple

## Color System

### Palette Structure

```
Brand Colors:
  primary     — main brand color (buttons, links, accents)
  secondary   — supporting brand color (optional)

Neutral Colors:
  gray-50     — lightest (backgrounds)
  gray-100    — light borders
  gray-200    — disabled states
  gray-300    — placeholder text
  gray-500    — secondary text
  gray-700    — primary text
  gray-900    — headings, darkest text

Semantic Colors:
  success     — green (confirmations, positive states)
  warning     — amber/yellow (caution states)
  error       — red (errors, destructive actions)
  info        — blue (informational messages)
```

### Color Tokens for Light/Dark Mode

Each semantic color needs light and dark mode values:

```
Light mode:
  color-bg-page:        white
  color-bg-surface:     gray-50
  color-text-primary:   gray-900
  color-text-secondary: gray-500
  color-border:         gray-200

Dark mode:
  color-bg-page:        gray-900
  color-bg-surface:     gray-800
  color-text-primary:   gray-50
  color-text-secondary: gray-400
  color-border:         gray-700
```

Rules:
- Typography tokens do NOT change between light/dark mode
- Spacing tokens do NOT change between modes
- Only color tokens have modes
- Always check WCAG contrast: 4.5:1 for normal text, 3:1 for large text
- Test with colorblind simulation (never rely on color alone)

## Typography System

### Type Scale

Use a mathematical ratio for consistent sizing. Common ratios:
- 1.125 (Major Second) — compact, good for data-heavy apps
- 1.200 (Minor Third) — compact, good for data-dense interfaces
- 1.250 (Major Third) — balanced, recommended for SaaS
- 1.333 (Perfect Fourth) — dramatic, good for editorial

Recommended SaaS type scale (1.250 ratio, base 16px):

```
font-size-xs:     12px   — captions, labels, helper text
font-size-sm:     14px   — secondary text, table cells
font-size-base:   16px   — body text (base)
font-size-lg:     18px   — lead paragraphs, large body
font-size-xl:     20px   — H4 / small headings
font-size-2xl:    24px   — H3
font-size-3xl:    30px   — H2
font-size-4xl:    36px   — H1
font-size-5xl:    48px   — Display / hero headings
```

### Font Families

Typical SaaS stack:
```
font-sans:    'Inter', system-ui, sans-serif      — UI, body text
font-mono:    'Fira Code', 'Consolas', monospace   — code blocks
font-display: 'Poppins', sans-serif                — headings (optional)
```

Rules:
- Max 2 font families (one for body, one for display — or same for both)
- Inter is the de facto SaaS standard for body text
- System fonts as fallback for performance

### Line Height

- Larger text (headings): line-height ratio 1.1–1.2
- Body text: line-height ratio 1.4–1.6
- Small text (captions): line-height ratio 1.5–1.7
- Round calculated line-height to nearest 4px for pixel grid alignment

### Font Weight

```
font-weight-regular:   400  — body text
font-weight-medium:    500  — labels, emphasized text
font-weight-semibold:  600  — subheadings, buttons
font-weight-bold:      700  — headings
```

### Letter Spacing

- Headings (large text): -0.01em to -0.02em (tighten)
- Body: 0 (default)
- All-caps labels: +0.05em to +0.1em (loosen)

## Spacing System

Use 4px base unit grid. Everything is a multiple of 4:

```
spacing-0:    0px
spacing-1:    4px    — tight gaps (icon-to-text)
spacing-2:    8px    — compact padding
spacing-3:    12px   — small component padding
spacing-4:    16px   — base padding (cards, inputs)
spacing-5:    20px   — medium gaps
spacing-6:    24px   — section padding
spacing-8:    32px   — large gaps between groups
spacing-10:   40px   — section margins
spacing-12:   48px   — major section spacing
spacing-16:   64px   — page-level spacing
spacing-20:   80px   — hero section spacing
```

Rules:
- All spacing, padding, margin, gap use tokens from this scale
- Never use arbitrary values (7px, 13px, 22px)
- Component internal padding: spacing-3 to spacing-4 typically
- Space between related elements: spacing-2 to spacing-3
- Space between unrelated sections: spacing-8 to spacing-12

## Border Radius

```
radius-none:  0px    — sharp corners
radius-sm:    4px    — inputs, small elements
radius-md:    8px    — cards, containers (most common)
radius-lg:    12px   — modals, large cards
radius-xl:    16px   — promotional cards
radius-full:  9999px — pills, avatars, badges
```

## Shadow System

```
shadow-sm:    0 1px 3px rgba(0,0,0,0.1)     — subtle lift (cards at rest)
shadow-md:    0 4px 6px rgba(0,0,0,0.1)     — cards on hover, dropdowns
shadow-lg:    0 10px 15px rgba(0,0,0,0.10)  — dropdowns, popovers
shadow-xl:    0 20px 25px rgba(0,0,0,0.15)  — modals, dialogs
```

## Core Component Patterns

Minimum component set for SaaS MVP:

```
Primitives:
  Button        — primary, secondary, ghost, destructive variants
  Input         — text, email, password, with label + error state
  Textarea      — multiline input
  Select        — dropdown select
  Checkbox      — single checkbox
  Radio         — radio group
  Toggle/Switch — on/off toggle
  Badge         — status labels (success, warning, error, neutral)
  Avatar        — user image with fallback initials

Layout:
  Card          — content container with padding, border, shadow
  Sidebar       — navigation sidebar
  Header/Navbar — top navigation bar
  Container     — max-width centered wrapper
  Stack         — vertical/horizontal spacing utility
  Divider       — horizontal separator

Feedback:
  Alert         — info, success, warning, error messages
  Toast         — ephemeral notification
  Modal/Dialog  — overlay with content
  Tooltip       — hover info
  Skeleton      — loading placeholder

Navigation:
  Tabs          — horizontal tab navigation
  Breadcrumbs   — hierarchical path
  Pagination    — page navigation

Data:
  Table         — data table with sortable columns
  Empty State   — placeholder when no data
```

### Component States

Every interactive component needs these states defined:
- Default
- Hover
- Focus (keyboard navigation, must be visible)
- Active (pressed)
- Disabled (reduced opacity, no interaction)
- Error (for inputs — red border + error message)
- Loading (spinner or skeleton)

## Responsive Breakpoints

```
sm:   640px    — mobile landscape
md:   768px    — tablet
lg:   1024px   — desktop
xl:   1280px   — large desktop
2xl:  1536px   — wide monitors
```

Design mobile-first: base styles for mobile, add complexity at larger breakpoints.

## Implementation Format

When filling design-system doc, define tokens as CSS custom properties:

```css
:root {
  /* Colors */
  --color-primary: #0066ff;
  --color-text-primary: #1a1a1a;
  --color-bg-page: #ffffff;

  /* Typography */
  --font-sans: 'Inter', system-ui, sans-serif;
  --font-size-base: 1rem;

  /* Spacing */
  --spacing-4: 1rem;

  /* Radius */
  --radius-md: 0.5rem;
}
```

For Tailwind CSS projects, define in tailwind.config.js extend section instead.

## Anti-Patterns

- Hardcoding values instead of using tokens
- Creating tokens for one-off values (not reusable)
- Value-based naming (color-blue instead of color-primary)
- Too many spacing values (stick to 4px grid)
- Inconsistent component states (some have hover, some don't)
- No dark mode consideration in color tokens
- Mixing px and rem without system (pick one for spacing, use rem for font sizes)
- Over-engineering design system before MVP (start with colors, type, spacing — add components as needed)
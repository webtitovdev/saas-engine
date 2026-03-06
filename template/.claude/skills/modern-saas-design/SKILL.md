---
name: modern-saas-design
description: Visual quality standards, competitor design analysis, modern Tailwind/shadcn recipes for landing pages, dashboards, auth pages, micro-interactions. Reference for designer and frontend-developer agents to produce premium-looking SaaS UI.
user-invocable: false
---

# Modern SaaS Design

Visual quality reference for designer (specs) and frontend-developer (implementation). Complements design-system-patterns (token structure) and landing-page-patterns (copy/conversion).

**See also**: design-system-patterns (token layers, naming), landing-page-patterns (section order, copy formulas), frontend-architecture (code structure).

## 1. Visual Quality Bar

What separates a premium SaaS ($50+/mo) from a weekend project:

### Depth & Layers
- Background layer (gray-50 or subtle pattern) + card layer (white, shadow-sm) + elevated layer (modals, shadow-xl)
- Minimum 2 visual depth levels on every screen
- Cards float above background — never flat borders without shadows
- Modals dim the page (backdrop-blur + dark overlay)

### Breathing Room
- Landing page sections: py-20 to py-24 minimum
- Dashboard content area: p-6 minimum
- Card internal padding: p-5 to p-6
- Space between cards: gap-4 to gap-6
- Whitespace is not waste — it signals premium

### 60-30-10 Color Rule
- 60% neutral (white, gray-50, gray-100) — backgrounds, cards
- 30% supporting (gray-600, gray-900) — text, borders, icons
- 10% brand color — CTAs, active states, accents, links
- Breaking this ratio = visual noise

### Typography Hierarchy
- Create contrast through size AND weight, not color alone
- Page title: text-2xl to text-3xl, font-semibold, gray-900
- Subtitle/description: text-sm, font-normal, gray-500
- The gap between these two creates hierarchy automatically
- Heading letter-spacing: tracking-tight (-0.01em to -0.025em)

### Consistency Tax
- ONE border-radius per component category (buttons = rounded-lg everywhere)
- ONE shadow scale (never mix arbitrary shadow values)
- ONE font — Inter handles everything; second font only if brand demands it
- If it doesn't match the system, it's wrong

### Polish Signals
- Smooth transitions on every interactive element (duration-150 to duration-200)
- Hover states on everything clickable — no dead clicks
- Focus-visible rings for keyboard navigation
- Loading skeletons that match actual content layout
- Empty states with illustration + helpful CTA
- Favicon, OG image, page titles — details matter

## 2. Reference Products

### Clean Minimal (B2B, Productivity)
**Linear** — master class in minimal SaaS design:
- Near-monochrome palette, color only for status/accents
- Custom font (Inter variant) with tight letter-spacing on headings
- Ultra-thin borders (border-gray-200), cards barely lifted
- Keyboard-first: command palette, shortcut hints everywhere
- Purple accent used sparingly — active states and primary CTAs only

**Notion** — content-first design:
- Maximum whitespace, content breathes
- Minimal chrome — sidebar + content, no competing elements
- Icon system as navigation (sidebar icons double as page identifiers)
- Hover-reveal controls (toolbar appears on block hover)

**Stripe Dashboard** — data density done right:
- White cards on gray-50 background (clear depth)
- Charts with brand gradient fills
- Dense data tables that don't feel cramped (consistent cell padding)
- Breadcrumb navigation for deep pages

### Bold & Vibrant (Consumer, Creative)
**Figma** — colorful without chaos:
- Dark sidebar, light content area (strong visual zones)
- Multiple accent colors but each has clear purpose
- Rounded corners (radius-xl on cards)
- Playful illustrations in empty states and onboarding

**Canva** — approachable design tool:
- Gradient CTAs (purple-to-blue)
- Card-heavy layout with image previews
- Rounded, friendly shapes everywhere
- Strong visual hierarchy through card sizes

### Dark & Technical (Dev Tools, Data)
**Vercel** — dark mode perfection:
- Near-black background (#000), white text, minimal accents
- Border-based cards (no shadows in dark mode — borders work better)
- Monospace accents for technical elements (deploy URLs, branch names)
- Gradient text for hero headings

**Railway** — modern dark dashboard:
- Purple-blue gradient accents on dark background
- Glow effects on active elements
- Terminal-style deployment logs
- Status indicators with semantic colors on dark background

**GitHub** — information-dense without clutter:
- Subtle color-coded indicators (green for additions, red for deletions)
- Tab navigation for content switching
- Contribution graph as visual identity element
- Muted palette with strong semantic colors for actions

## 3. Competitor Design Analysis Framework

When designer agent reads competitor-analysis.md, extract for each competitor:

```
1. Color scheme: primary color, number of accent colors, light/dark mode
2. Typography: heading font, body font, hero heading size
3. Layout: sidebar/topnav, max content width, grid system
4. Depth model: shadows vs borders, number of visual layers
5. Distinctive element: one thing they do uniquely well
6. Weakness: one visual area where we can surpass them
```

Output format for design-decisions-log:
```
| # | Competitor Visual Insight | Our Response |
|---|---------------------------|--------------|
| 1 | Competitor X uses flat borders, no shadows | We'll use shadow-sm for cards — more depth |
| 2 | All competitors use blue primary | We'll use [different color] to stand out |
| 3 | No competitor has dark mode | We'll include dark mode tokens from day 1 |
```

## 4. Landing Page Visual Recipes

### Hero Section — Gradient Mesh Background

```tsx
<section className="relative isolate overflow-hidden bg-white">
  {/* Gradient mesh — subtle, not overwhelming */}
  <div
    className="absolute inset-x-0 -top-40 -z-10 transform-gpu overflow-hidden blur-3xl sm:-top-80"
    aria-hidden="true"
  >
    <div
      className="relative left-[calc(50%-11rem)] aspect-[1155/678] w-[36.125rem]
                 -translate-x-1/2 rotate-[30deg] bg-gradient-to-tr
                 from-primary-200 to-primary-400 opacity-30 sm:left-[calc(50%-30rem)] sm:w-[72.1875rem]"
      style={{
        clipPath: 'polygon(74.1% 44.1%, 100% 61.6%, 97.5% 26.9%, 85.5% 0.1%, 80.7% 2%, 72.5% 32.5%, 60.2% 62.4%, 52.4% 68.1%, 47.5% 58.3%, 45.2% 34.5%, 27.5% 76.7%, 0.1% 64.9%, 17.9% 100%, 27.6% 76.8%, 76.1% 97.7%, 74.1% 44.1%)',
      }}
    />
  </div>

  <div className="mx-auto max-w-7xl px-6 py-24 sm:py-32 lg:py-40">
    <div className="mx-auto max-w-2xl text-center">
      {/* Badge above heading */}
      <div className="mb-8 flex justify-center">
        <div className="rounded-full bg-primary-50 px-3 py-1 text-sm font-medium text-primary-700 ring-1 ring-inset ring-primary-600/20">
          Now in public beta
        </div>
      </div>

      <h1 className="text-4xl font-bold tracking-tight text-gray-900 sm:text-6xl">
        {/* Gradient text for emphasis */}
        Ship faster with{' '}
        <span className="bg-gradient-to-r from-primary-600 to-primary-400 bg-clip-text text-transparent">
          smarter tools
        </span>
      </h1>

      <p className="mt-6 text-lg leading-8 text-gray-600">
        Subheadline goes here — one or two sentences maximum.
      </p>

      <div className="mt-10 flex items-center justify-center gap-x-4">
        <a href="#" className="rounded-lg bg-primary-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition-all duration-150 hover:bg-primary-500 hover:shadow-md">
          Start free trial
        </a>
        <a href="#" className="group flex items-center gap-1 text-sm font-semibold text-gray-900 transition-colors duration-150 hover:text-primary-600">
          See demo
          <span className="transition-transform duration-150 group-hover:translate-x-0.5" aria-hidden="true">&rarr;</span>
        </a>
      </div>
    </div>
  </div>
</section>
```

Key classes: `blur-3xl` for mesh, `bg-clip-text text-transparent` for gradient text, `group-hover:translate-x-0.5` for arrow animation, `ring-1 ring-inset` for badge.

### Hero Section — Grid Pattern Background (alternative)

```tsx
<section className="relative overflow-hidden bg-white">
  {/* Dot grid pattern */}
  <div className="absolute inset-0 bg-[radial-gradient(#e5e7eb_1px,transparent_1px)] [background-size:16px_16px] [mask-image:radial-gradient(ellipse_50%_50%_at_50%_50%,#000_60%,transparent_100%)]" />

  <div className="relative mx-auto max-w-7xl px-6 py-24 sm:py-32">
    {/* content same as above */}
  </div>
</section>
```

Key: `[background-size:16px_16px]` for grid density, `[mask-image:radial-gradient(...)]` for fade-out edges.

### Feature Section — Bento Grid

```tsx
<section className="bg-gray-50 py-20 sm:py-24">
  <div className="mx-auto max-w-7xl px-6">
    <div className="mx-auto max-w-2xl text-center">
      <p className="text-sm font-semibold uppercase tracking-wider text-primary-600">Features</p>
      <h2 className="mt-2 text-3xl font-bold tracking-tight text-gray-900">
        Everything you need to ship
      </h2>
    </div>

    <div className="mx-auto mt-16 grid max-w-5xl grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {/* Feature card */}
      <div className="group relative rounded-2xl border border-gray-200 bg-white p-6 transition-all duration-200 hover:shadow-md hover:border-gray-300">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary-50">
          {/* <Icon className="h-5 w-5 text-primary-600" /> */}
        </div>
        <h3 className="mt-4 text-base font-semibold text-gray-900">Feature name</h3>
        <p className="mt-2 text-sm leading-6 text-gray-600">
          Short description of the feature benefit.
        </p>
      </div>

      {/* Large featured card (spans 2 cols) */}
      <div className="group relative rounded-2xl border border-gray-200 bg-white p-6 sm:col-span-2 transition-all duration-200 hover:shadow-md hover:border-gray-300">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary-50">
          {/* <Icon className="h-5 w-5 text-primary-600" /> */}
        </div>
        <h3 className="mt-4 text-base font-semibold text-gray-900">Main feature</h3>
        <p className="mt-2 text-sm leading-6 text-gray-600">
          Longer description for the highlighted feature.
        </p>
        {/* Optional: product screenshot */}
        <div className="mt-6 rounded-lg border border-gray-100 bg-gray-50 p-2">
          {/* <Image src="..." alt="..." /> */}
        </div>
      </div>
    </div>
  </div>
</section>
```

Key: `rounded-2xl` for modern feel, `hover:shadow-md hover:border-gray-300` for lift effect, icon in colored `rounded-lg` background.

### Pricing Section

```tsx
<section className="bg-white py-20 sm:py-24">
  <div className="mx-auto max-w-7xl px-6">
    <div className="mx-auto max-w-2xl text-center">
      <h2 className="text-3xl font-bold tracking-tight text-gray-900">
        Simple, transparent pricing
      </h2>
      <p className="mt-4 text-lg text-gray-600">No hidden fees. Cancel anytime.</p>
    </div>

    <div className="mx-auto mt-16 grid max-w-lg grid-cols-1 gap-8 lg:max-w-4xl lg:grid-cols-2">
      {/* Standard tier */}
      <div className="rounded-2xl border border-gray-200 bg-white p-8">
        <h3 className="text-lg font-semibold text-gray-900">Starter</h3>
        <p className="mt-2 text-sm text-gray-500">For individuals and small teams.</p>
        <p className="mt-6">
          <span className="text-4xl font-bold tracking-tight text-gray-900">$19</span>
          <span className="text-sm text-gray-500">/month</span>
        </p>
        <a href="#" className="mt-6 block rounded-lg border border-primary-600 px-4 py-2.5 text-center text-sm font-semibold text-primary-600 transition-colors duration-150 hover:bg-primary-50">
          Get started
        </a>
        <ul className="mt-8 space-y-3">
          {/* <li className="flex items-center gap-3 text-sm text-gray-600">
            <Check className="h-4 w-4 text-primary-600 flex-shrink-0" /> Feature
          </li> */}
        </ul>
      </div>

      {/* Highlighted tier */}
      <div className="relative rounded-2xl border-2 border-primary-600 bg-white p-8 shadow-lg shadow-primary-600/10">
        <div className="absolute -top-4 left-1/2 -translate-x-1/2 rounded-full bg-primary-600 px-4 py-1 text-xs font-semibold text-white">
          Most popular
        </div>
        <h3 className="text-lg font-semibold text-gray-900">Pro</h3>
        <p className="mt-2 text-sm text-gray-500">For growing businesses.</p>
        <p className="mt-6">
          <span className="text-4xl font-bold tracking-tight text-gray-900">$49</span>
          <span className="text-sm text-gray-500">/month</span>
        </p>
        <a href="#" className="mt-6 block rounded-lg bg-primary-600 px-4 py-2.5 text-center text-sm font-semibold text-white shadow-sm transition-all duration-150 hover:bg-primary-500 hover:shadow-md">
          Get started
        </a>
        <ul className="mt-8 space-y-3">
          {/* same list format */}
        </ul>
      </div>
    </div>
  </div>
</section>
```

Key: highlighted tier has `border-2 border-primary-600`, `shadow-lg shadow-primary-600/10` (colored shadow), floating badge with `-top-4`.

### Testimonials

```tsx
<section className="bg-gray-50 py-20 sm:py-24">
  <div className="mx-auto max-w-7xl px-6">
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
      <div className="rounded-2xl bg-white p-6 shadow-sm">
        <div className="flex items-center gap-3">
          {/* <Avatar /> */}
          <div className="h-10 w-10 rounded-full bg-gradient-to-br from-primary-400 to-primary-600" />
          <div>
            <p className="text-sm font-semibold text-gray-900">Jane Doe</p>
            <p className="text-xs text-gray-500">CEO, Acme Inc</p>
          </div>
        </div>
        <p className="mt-4 text-sm leading-6 text-gray-600">
          "Testimonial text with specific results."
        </p>
      </div>
    </div>
  </div>
</section>
```

### Final CTA Section

```tsx
<section className="relative isolate overflow-hidden bg-gray-900 py-20 sm:py-24">
  <div
    className="absolute inset-0 -z-10 bg-[radial-gradient(45rem_50rem_at_top,theme(colors.primary.200),transparent)] opacity-20"
  />
  <div className="mx-auto max-w-2xl text-center">
    <h2 className="text-3xl font-bold tracking-tight text-white">Ready to get started?</h2>
    <p className="mt-4 text-lg text-gray-300">Try free for 14 days. No credit card required.</p>
    <a href="#" className="mt-8 inline-block rounded-lg bg-white px-6 py-3 text-sm font-semibold text-gray-900 shadow-sm transition-all duration-150 hover:bg-gray-100 hover:shadow-md">
      Start free trial
    </a>
  </div>
</section>
```

Key: dark background with radial gradient glow, white CTA button (inverted).

## 5. Dashboard Visual Recipes

### Sidebar Navigation

```tsx
<aside className="flex h-screen w-64 flex-col border-r border-gray-200 bg-white">
  {/* Logo area */}
  <div className="flex h-16 items-center gap-2 border-b border-gray-200 px-6">
    <div className="h-8 w-8 rounded-lg bg-primary-600" />
    <span className="text-sm font-semibold text-gray-900">AppName</span>
  </div>

  {/* Navigation */}
  <nav className="flex-1 space-y-1 px-3 py-4">
    {/* Active item */}
    <a href="#" className="flex items-center gap-3 rounded-lg bg-primary-50 px-3 py-2 text-sm font-medium text-primary-700">
      {/* <Icon className="h-4 w-4" /> */}
      Dashboard
    </a>
    {/* Inactive item */}
    <a href="#" className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-gray-700 transition-colors duration-150 hover:bg-gray-100 hover:text-gray-900">
      {/* <Icon className="h-4 w-4 text-gray-400" /> */}
      Projects
    </a>
  </nav>

  {/* User section at bottom */}
  <div className="border-t border-gray-200 p-4">
    <div className="flex items-center gap-3">
      <div className="h-8 w-8 rounded-full bg-gray-200" />
      <div className="flex-1 truncate">
        <p className="truncate text-sm font-medium text-gray-900">User name</p>
        <p className="truncate text-xs text-gray-500">user@email.com</p>
      </div>
    </div>
  </div>
</aside>
```

Key: active state = `bg-primary-50 text-primary-700`, hover = `hover:bg-gray-100`, user section at bottom with `border-t`.

### Stat Cards

```tsx
<div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
  {/* Stat card */}
  <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
    <div className="flex items-center gap-3">
      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-50">
        {/* <Icon className="h-5 w-5 text-blue-600" /> */}
      </div>
      <p className="text-sm font-medium text-gray-500">Total Revenue</p>
    </div>
    <p className="mt-3 text-2xl font-semibold text-gray-900">$45,231</p>
    <div className="mt-1 flex items-center gap-1">
      {/* <TrendingUp className="h-3 w-3 text-green-600" /> */}
      <span className="text-xs font-medium text-green-600">+12.5%</span>
      <span className="text-xs text-gray-400">vs last month</span>
    </div>
  </div>
</div>
```

Key: colored icon background (`bg-blue-50`), trend indicator with semantic color, `rounded-xl` for modern feel. Each card uses different icon bg color: `bg-blue-50`, `bg-green-50`, `bg-amber-50`, `bg-purple-50`.

### Page Header

```tsx
<div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
  <div>
    <h1 className="text-2xl font-semibold tracking-tight text-gray-900">Projects</h1>
    <p className="mt-1 text-sm text-gray-500">Manage and track your active projects.</p>
  </div>
  <button className="inline-flex items-center gap-2 rounded-lg bg-primary-600 px-4 py-2.5 text-sm font-medium text-white shadow-sm transition-all duration-150 hover:bg-primary-500 hover:shadow-md">
    {/* <Plus className="h-4 w-4" /> */}
    New project
  </button>
</div>
```

### Data Table

```tsx
<div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
  <table className="w-full">
    <thead>
      <tr className="border-b border-gray-200 bg-gray-50/50">
        <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
          Name
        </th>
        {/* more headers */}
      </tr>
    </thead>
    <tbody className="divide-y divide-gray-100">
      <tr className="transition-colors duration-100 hover:bg-gray-50/50">
        <td className="px-4 py-3.5 text-sm font-medium text-gray-900">Item name</td>
        <td className="px-4 py-3.5 text-sm text-gray-500">Secondary info</td>
        <td className="px-4 py-3.5">
          <span className="inline-flex items-center rounded-full bg-green-50 px-2 py-0.5 text-xs font-medium text-green-700">
            Active
          </span>
        </td>
      </tr>
    </tbody>
  </table>
</div>
```

Key: `rounded-xl` wrapper, `bg-gray-50/50` header (subtle), `divide-gray-100` between rows, status badge with `rounded-full`.

## 6. Auth Page Recipes

### Centered Card with Background Pattern

```tsx
<div className="flex min-h-screen items-center justify-center bg-gray-50">
  {/* Subtle grid background */}
  <div className="absolute inset-0 bg-[linear-gradient(to_right,#f0f0f0_1px,transparent_1px),linear-gradient(to_bottom,#f0f0f0_1px,transparent_1px)] bg-[size:4rem_4rem]" />

  <div className="relative w-full max-w-sm px-4">
    {/* Logo */}
    <div className="mb-8 flex justify-center">
      <div className="flex items-center gap-2">
        <div className="h-9 w-9 rounded-lg bg-primary-600" />
        <span className="text-xl font-semibold text-gray-900">AppName</span>
      </div>
    </div>

    {/* Card */}
    <div className="rounded-xl border border-gray-200 bg-white p-8 shadow-sm">
      <h1 className="text-center text-xl font-semibold text-gray-900">Welcome back</h1>
      <p className="mt-2 text-center text-sm text-gray-500">Sign in to your account</p>

      <form className="mt-6 space-y-4">
        {/* inputs */}
      </form>

      {/* Divider */}
      <div className="relative my-6">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-gray-200" />
        </div>
        <div className="relative flex justify-center text-xs uppercase">
          <span className="bg-white px-2 text-gray-400">or continue with</span>
        </div>
      </div>

      {/* Social buttons */}
      <div className="grid grid-cols-2 gap-3">
        <button className="flex items-center justify-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 transition-colors duration-150 hover:bg-gray-50">
          Google
        </button>
        <button className="flex items-center justify-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 transition-colors duration-150 hover:bg-gray-50">
          GitHub
        </button>
      </div>
    </div>

    <p className="mt-6 text-center text-sm text-gray-500">
      Don't have an account?{' '}
      <a href="#" className="font-medium text-primary-600 hover:text-primary-500">Sign up</a>
    </p>
  </div>
</div>
```

## 7. Micro-interactions & Polish

### Transitions (mandatory defaults)

```
All interactive elements:    transition-colors duration-150
Cards on hover:              transition-all duration-200
Transform animations:        transition-transform duration-200
Shadow changes:              transition-shadow duration-200
Combined (common):           transition-all duration-150

Easings:
  Default:        ease (Tailwind default — fine for most)
  Enter/appear:   ease-out
  Exit/leave:     ease-in
  Spring-like:    use framer-motion for complex springs
```

### Hover Patterns

```
Buttons (primary):   hover:bg-primary-500 (lighter) + hover:shadow-md
Buttons (outline):   hover:bg-gray-50
Cards:               hover:shadow-md + hover:border-gray-300
                     or: hover:-translate-y-0.5 hover:shadow-md
Table rows:          hover:bg-gray-50/50
Links (text):        hover:text-primary-600 + underline-offset-4 hover:underline
Nav items:           hover:bg-gray-100
Icon buttons:        hover:bg-gray-100 rounded-lg p-2
Sidebar items:       hover:bg-gray-100 hover:text-gray-900
```

### Focus Patterns

```
Primary focus ring:   focus-visible:outline-none focus-visible:ring-2
                      focus-visible:ring-primary-600 focus-visible:ring-offset-2
Destructive:          focus-visible:ring-red-600
Always use focus-visible, not focus (no ring on mouse click)
```

### Loading Patterns

```
Button loading:    disabled state + Loader2 icon with animate-spin
Page loading:      Skeleton components matching content layout
                   Use animate-pulse on skeleton blocks
Table loading:     5 skeleton rows matching column widths
Stat cards:        Skeleton rectangles for value + label
Full page:         loading.tsx with skeleton matching page structure
```

### Scroll Effects

```
Sticky header:        sticky top-0 z-40 backdrop-blur-sm bg-white/80 border-b
                      Add shadow on scroll (via JS: shadow-sm when scrollY > 0)
Scroll-to-top:        Show button at scrollY > 400, fade in/out
Section animations:   Use intersection observer + opacity/translateY transition
                      Subtle only — no dramatic slide-ins
```

### Modern Tailwind Techniques

```
Gradient text:        bg-gradient-to-r from-X to-Y bg-clip-text text-transparent
Backdrop blur:        backdrop-blur-sm bg-white/80 (for sticky headers, modals)
Colored shadows:      shadow-lg shadow-primary-600/10 (shadow takes brand color)
Ring for badges:      ring-1 ring-inset ring-primary-600/20
Group hover:          group on parent, group-hover:* on children
Mask image:           [mask-image:radial-gradient(...)] for fading backgrounds
Arbitrary values:     [background-size:16px_16px] for custom patterns
Container queries:    @container for truly component-responsive design
Opacity variants:     bg-white/80 for translucent layers
```

## 8. Anti-Patterns

Visual mistakes that make a SaaS look amateurish:

```
FLAT WHITE SYNDROME:
  Problem:   Entire page is white with gray borders. No depth.
  Fix:       bg-gray-50 base + white cards with shadow-sm = instant depth.

BORDER OVERLOAD:
  Problem:   Every element has a visible border. Looks like a wireframe.
  Fix:       Use shadows for depth. Borders only for tables and input fields.

MONOTONE TEXT:
  Problem:   All text same size, same weight, same color.
  Fix:       title=2xl/semibold/gray-900, body=sm/normal/gray-600, label=xs/medium/gray-500.

DEAD INTERACTIONS:
  Problem:   Clickable elements have no hover/active feedback.
  Fix:       Every interactive element gets transition + hover state. No exceptions.

RAINBOW SYNDROME:
  Problem:   Too many colors, each section a different palette.
  Fix:       60-30-10 rule. One brand color, rest is neutral.

GENERIC STOCK:
  Problem:   Stock photos instead of product screenshots in hero.
  Fix:       Show actual UI. Even a mockup screenshot beats a stock image.

FONT CHAOS:
  Problem:   3+ fonts, inconsistent weights.
  Fix:       One font (Inter), three weights (400, 500, 600). That's it for MVP.

SPACING LOTTERY:
  Problem:   Random padding values — 12px here, 17px there, 23px elsewhere.
  Fix:       4px grid. Only multiples of 4. Use Tailwind spacing scale exclusively.

CONTRAST FAIL:
  Problem:   Light gray text on white background. Looks "designed" but unreadable.
  Fix:       Body text: text-gray-600 minimum. Headings: text-gray-900.
             Test: squint test — if you can't read it squinting, contrast is too low.

SHADOW SOUP:
  Problem:   Different shadow values on every element.
  Fix:       3 shadow levels: sm (cards), md (hover/dropdown), lg (modals). That's all.
```

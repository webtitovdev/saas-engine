---
description: Generate design system and UI/UX specs for phase 5.
---

# /build-design

## Pre-flight Checks

1. Read `.claude/state/project-state.json`.
2. Verify `current_step` is `"build-design"`.
3. Verify `steps.build-marketing.status` is `"approved"` or `"skipped"`.

## Mark Step In Progress

If `steps.build-design.status` is `"not_started"`:
1. Set `steps.build-design.status` = `"in_progress"`
2. Set `steps.build-design.started_at` = ISO timestamp
3. Log: `[{timestamp}] [STATE] step build-design: not_started → in_progress`

## Context Loading

**Full mode:** Read: `idea-brief.md`, `competitor-analysis.md`, `prd.md`, `user-flows.md`, `pages-screens-map.md`, `content-copy-doc.md`, `landing-page-copy.md`.

**Solo mode** (check `mode` in project-state.json): Read: `idea-brief.md` (exists — created by /quick-start), `prd.md`, `user-flows.md`, `pages-screens-map.md`, `content-copy-doc.md`. Skip `landing-page-copy.md` and `competitor-analysis.md` (do not exist in solo mode).

## Execution — Delegate to Designer Agent

```
Agent(subagent_type="designer", prompt="""
You are building Phase 5 (Design) documents.

Read ALL approved documents, especially:
- Competitor Analysis → extract visual design patterns of top competitors (skip if solo mode)
- Pages & Screens Map → every screen you need to spec
- User Flows → interaction patterns
- Content & Copy Doc → text content for each screen
- Landing Page Copy → public-facing design (skip if solo mode — doc does not exist)

BEFORE designing, analyze competitor visual patterns from competitor-analysis.md (full mode).
Extract: color schemes, layout patterns, typography choices, standout design elements.
Include these visual insights in design-decisions-log.

The design system MUST include a "Visual Recipes" section with concrete visual patterns
for minimum 6 UI areas: hero section, dashboard layout, auth card, stat card, data table,
pricing card. These recipes describe WHAT the frontend-developer should implement visually —
specific visual descriptions with token references, not code.

Quality bar: the result must look like a premium SaaS product ($50+/mo tier),
not a default template or bootstrap project. Reference the modern-saas-design skill.

Build 3 documents:

1. `docs/phase-5-design/design-system.md` (snapshot)
   → Design tokens: colors (brand + semantic + neutral), typography (scale, fonts),
     spacing (4px grid), border-radius, shadows, breakpoints
   → Component inventory: all primitives (button, input, card, etc.) with states
   → Light/dark mode token mapping
   → Reference the design-system-patterns skill

2. `docs/phase-5-design/ui-ux-specs.md` (snapshot)
   → For each screen from Pages Map: layout description, component usage,
     responsive behavior, interaction states, loading/error/empty states
   → Navigation structure (sidebar / tabs / breadcrumbs)
   → Mobile adaptation strategy

3. `docs/phase-5-design/design-decisions-log.md` (log)
   → Initial design decisions: why this color scheme, why this layout pattern,
     why these component choices. Format: decision + rationale + alternatives considered.
   → This is append-only — new decisions get added over time.

BEFORE generating, ask user 3-4 closed questions:
- Visual style (minimal/clean / bold/colorful / corporate/professional / playful?)
- Inspiration (any apps/sites they admire? propose 3 based on niche)
- Primary color preference (propose 3 palettes based on competitors + style)
- Dashboard layout (sidebar + content / top-nav + content / card-grid?)

If during design work you identify issues with the landing page copy or content copy
(e.g., text too long for layout, heading hierarchy mismatch, missing sections needed
for design), list them at the end of your output under:

"⚠️ Copy adjustments needed:
  → landing-page-copy.md: {issue}
  → content-copy-doc.md: {issue}
Consider running /update on these documents."

Generate ALL 3 documents with correct metablocks, status "draft".
Design system must have concrete token values (hex colors, px sizes, font names).
""")
```

## Validation, State Update, Logging, Output

Validate: design-system has color tokens + component list + Visual Recipes section (min 6 patterns), ui-ux-specs covers screens from pages-map with visual polish notes per screen, design-decisions-log has at least 5 decisions + competitor visual insights (full mode).

## State Update, Logging, Output

1. Set `steps.build-design.status` = `"completed"`, set `completed_at`.
2. Set document statuses to `"draft"`: `design-system`, `ui-ux-specs`, `design-decisions-log`.
3. Log:
   ```
   [{timestamp}] [STATE] step build-design: in_progress → completed
   [{timestamp}] [DOCUMENT] design-system.md | status: empty → draft
   [{timestamp}] [DOCUMENT] ui-ux-specs.md | status: empty → draft
   [{timestamp}] [DOCUMENT] design-decisions-log.md | status: empty → draft
   ```
4. Output: summary + "Next: Run /review then /approve to proceed to architecture."

If designer flagged copy issues, append to output:
```
⚠️ Design found copy issues — see design-decisions-log.md for details.
Run /update landing-page-copy or /update content-copy-doc if needed.
```
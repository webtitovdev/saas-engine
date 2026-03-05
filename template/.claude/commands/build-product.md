---
description: Fill 5 product documents for phase 3 (PRD, User Flows, Pages Map, Copy, Pricing) using cascade logic.
---

# /build-product

## Pre-flight Checks

1. Read `.claude/state/project-state.json`.
2. Verify `current_step` is `"build-product"`.
3. Verify `steps.build-idea.status` is `"approved"` or `"skipped"`. If not — stop with guidance.
4. Verify Phase 1-2 documents exist and have `status ≥ "draft"`.

## Mark Step In Progress

If `steps.build-product.status` is `"not_started"`:
1. Set `steps.build-product.status` = `"in_progress"`
2. Set `steps.build-product.started_at` = ISO timestamp
3. Log: `[{timestamp}] [STATE] step build-product: not_started → in_progress`

## Context Loading

Read and hold in context:
1. `docs/phase-1-idea/idea-brief.md` — the foundation
2. `docs/phase-1-idea/competitor-analysis.md` — feature gaps and opportunities
3. `docs/phase-2-validation/customer-research.md` — personas and pain points
4. `docs/phase-2-validation/validation-verdict.md` — GO decision and conditions
5. `research/competitors-raw.md` — detailed competitor data for feature comparison
6. Document templates for all 5 target docs

## Execution — Two-Agent Delegation

This step uses TWO agents in sequence: product-architect for structure, content-writer for all client-facing copy.
After each agent completes, show a progress update before launching the next.

### Step A: Product Architect → PRD, User Flows, Pages Map, Pricing

Show: `[Step 1/2] Running product-architect — PRD, flows, screens, pricing...`

```
Agent(subagent_type="product-architect", prompt="""
You are building Phase 3 (Product) documents — structure and logic.

Read ALL Phase 1-2 approved documents first:
- docs/phase-1-idea/idea-brief.md
- docs/phase-1-idea/competitor-analysis.md
- docs/phase-2-validation/customer-research.md
- docs/phase-2-validation/validation-verdict.md
- research/competitors-raw.md

Then build these 4 documents in CASCADE ORDER:

1. `docs/phase-3-product/prd.md` (snapshot) — THE MASTER DOCUMENT
   ← From: idea-brief + competitor-analysis + customer-research + verdict
   → Vision, target user, features (MVP vs Later), priority matrix (impact×effort),
     user stories with acceptance criteria, non-functional requirements, out of scope

2. `docs/phase-3-product/user-flows.md` (snapshot)
   ← From: PRD (extract all user scenarios)
   → Step-by-step flows: registration, onboarding, core action, settings, billing, invite team
   → Use decision points, error states, edge cases
   → Reference the user-flow-patterns skill

3. `docs/phase-3-product/pages-screens-map.md` (snapshot)
   ← From: user-flows (every flow needs screens)
   → Every unique screen: name, URL path, purpose, key elements, connected flows
   → Organized: public pages, auth, dashboard, settings, admin

4. `docs/phase-3-product/pricing-business-rules.md` (snapshot)
   ← From: PRD (business model section)
   → Pricing tiers with features per tier, trial rules, limits, quotas, billing cycles
   → Reference the pricing-patterns skill

BEFORE generating, ask user 4-6 closed questions:
- MVP feature split (propose based on competitor gaps, ask to confirm)
- Free plan (yes/no, what limitations?)
- Key business rules (trial length, quotas)
- Critical user flows (which 2-3 are most important?)
- Must-have integrations for launch

Generate ALL 4 documents with correct metablocks, status "draft".
Every PRD user story must have testable acceptance criteria.
Ruthlessly cut MVP scope — smallest product that delivers core value.
""")
```

After Step A completes, show:
```
[Step 1/2 ✓] product-architect completed — 4 docs (prd, user-flows, pages-screens-map, pricing-business-rules)
```

### Step B: Content Writer → Content & Copy Doc

Show: `[Step 2/2] Running content-writer — content copy for all screens...`

```
Agent(subagent_type="content-writer", prompt="""
You are writing all client-facing copy for Phase 3.

Read the documents just created by product-architect:
- docs/phase-3-product/prd.md — features, value prop, target user
- docs/phase-3-product/user-flows.md — all user scenarios
- docs/phase-3-product/pages-screens-map.md — every screen that needs copy
- docs/phase-3-product/pricing-business-rules.md — pricing tiers to describe

Also read upstream context:
- docs/phase-1-idea/idea-brief.md — positioning
- docs/phase-2-validation/customer-research.md — customer language, pain points

Build 1 document:

1. `docs/phase-3-product/content-copy-doc.md` (snapshot)
   ← From: pages-screens-map (every screen needs copy)
   → Tone of voice guidelines and brand voice rules
   → For EACH screen from pages-map: headlines, subheadlines, CTAs, body copy
   → Microcopy: error messages, empty states, tooltips, button labels
   → Email templates: welcome, verification, password reset, invite, billing
   → Notification copy: in-app notifications text
   → SEO: meta titles, meta descriptions for all public pages

Write in customer language (from customer-research), not marketing jargon.
Apply copy formulas: PAS for problem sections, FAB for features, AIDA for CTAs.
Every CTA must have a clear action verb + value statement.
Generate with correct metablock, status "draft".
""")
```

## Post-Execution Validation

| File | Required Checks |
|------|----------------|
| `prd.md` | Has features table with MVP/Later column; has user stories with AC |
| `user-flows.md` | Has at least 4 flows (registration, onboarding, core, billing) |
| `pages-screens-map.md` | Has at least 10 unique screens with URL paths |
| `content-copy-doc.md` | Has copy entries matching screens from pages-map |
| `pricing-business-rules.md` | Has at least 2 pricing tiers with feature comparison |

## State Update & Logging

1. Set `steps.build-product.status` = `"completed"`, set `completed_at`.
2. Set document statuses to `"draft"`: `prd`, `user-flows`, `pages-screens-map`, `content-copy-doc`, `pricing-business-rules`.
3. Log:
   ```
   [{timestamp}] [STATE] step build-product: in_progress → completed
   [{timestamp}] [DOCUMENT] prd.md | status: empty → draft
   [{timestamp}] [DOCUMENT] user-flows.md | status: empty → draft
   [{timestamp}] [DOCUMENT] pages-screens-map.md | status: empty → draft
   [{timestamp}] [DOCUMENT] content-copy-doc.md | status: empty → draft
   [{timestamp}] [DOCUMENT] pricing-business-rules.md | status: empty → draft
   ```

## Output to User

```
[Command: /build-product]
[Status: ✓ Complete — 5 documents created]

Phase 3 — Product:
  ✓ prd.md                    — {N} features, {M} user stories
  ✓ user-flows.md             — {N} flows documented
  ✓ pages-screens-map.md      — {N} unique screens
  ✓ content-copy-doc.md       — Copy for all screens
  ✓ pricing-business-rules.md — {N} tiers defined

Next: Run /review then /approve to proceed to marketing.
```
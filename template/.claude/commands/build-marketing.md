---
description: Research marketing channels and fill 4 marketing documents for phase 4.
---

# /build-marketing

## Pre-flight Checks

1. Read `.claude/state/project-state.json`.
2. Verify `current_step` is `"build-marketing"`.
3. Verify `steps.build-product.status` is `"approved"`.

## Mark Step In Progress

If `steps.build-marketing.status` is `"not_started"`:
1. Set `steps.build-marketing.status` = `"in_progress"`
2. Set `steps.build-marketing.started_at` = ISO timestamp
3. Log: `[{timestamp}] [STATE] step build-marketing: not_started → in_progress`

## Context Loading

Read: `idea-brief.md`, `competitor-analysis.md`, `customer-research.md`, `prd.md`, `content-copy-doc.md`, `pricing-business-rules.md`, and `research/competitors-raw.md`.

## Execution — Two-Agent Delegation

This step uses TWO agents in sequence: marketer for strategy + research, content-writer for all copy.
After each agent completes, show a progress update before launching the next.

### Step A: Marketer → Marketing Strategy (research + strategy)

Show: `[Step 1/2] Running marketer — channel research + strategy...`

```
Agent(subagent_type="marketer", prompt="""
You are building the Marketing Strategy document for Phase 4.

Read ALL approved Phase 1-3 documents first. Pay special attention to:
- Idea Brief → positioning and UVP
- Competitor Analysis → their marketing channels
- Customer Research → where the audience hangs out
- PRD → features to highlight
- Content & Copy Doc → tone of voice
- Pricing → what to promote

FIRST: Do additional web research on marketing channels for this specific niche.
Search for: how competitors acquire users, what channels work for similar products,
community sizes on Reddit/Discord/Facebook for this audience.

BEFORE generating, ask user 3-5 closed questions:
- Marketing budget range (bootstrapped / $500/mo / $2K+ /mo?)
- Preferred channels (propose 2-3 based on research, ask to confirm)
- Launch strategy (quiet launch / Product Hunt / waitlist / beta invites?)
- Content creation capacity (user writes / hire writer / AI-only?)

Build 1 document:

1. `docs/phase-4-marketing/marketing-strategy.md` (snapshot)
   → Positioning statement, messaging pillars (3 max), channel strategy (2-3 primary channels),
     budget allocation, KPIs, 90-day launch plan
   → Reference the saas-marketing-channels skill

Generate with correct metablock, status "draft".
""")
```

After Step A completes, show:
```
[Step 1/2 ✓] marketer completed — 1 doc (marketing-strategy)
```

### Step B: Content Writer → Landing Page Copy, Content Plan, Ad Creatives

Show: `[Step 2/2] Running content-writer — landing page, content plan, ad creatives...`

```
Agent(subagent_type="content-writer", prompt="""
You are writing all marketing copy for Phase 4.

Read the marketing strategy just created:
- docs/phase-4-marketing/marketing-strategy.md — positioning, channels, messaging pillars

Also read upstream context:
- docs/phase-1-idea/idea-brief.md — product positioning
- docs/phase-1-idea/competitor-analysis.md — competitor positioning to differentiate from
- docs/phase-2-validation/customer-research.md — customer language, pain points, quotes
- docs/phase-3-product/prd.md — features to highlight
- docs/phase-3-product/content-copy-doc.md — tone of voice, brand voice
- docs/phase-3-product/pricing-business-rules.md — pricing tiers to present

Build 3 documents in order:

1. `docs/phase-4-marketing/landing-page-copy.md` (snapshot)
   → Full landing page: hero (H1 + subheadline + CTA), problem section, solution,
     features (3-6), social proof placeholders, pricing table, FAQ (8-10), final CTA, footer
   → Reference the landing-page-patterns skill
   → Apply copy formulas: PAS for hero, FAB for features, AIDA for CTA sections
   → SEO: include meta title, meta description, target keywords in headings

2. `docs/phase-4-marketing/content-plan.md` (snapshot)
   → 30-day content calendar, content pillars (3-4), formats per channel,
     SEO keywords (20+), topic ideas (30+), distribution strategy
   → Each topic idea must have: title, target keyword, search intent, funnel stage

3. `docs/phase-4-marketing/ad-creatives-brief.md` (snapshot)
   → Ad copy variants (3 per platform), target audiences for ads,
     A/B test hypotheses, budget recommendations per channel
   → Write actual ad copy (headlines, descriptions, CTAs), not just briefs

Write in customer language from customer-research. Every headline must pass the "so what?" test.
Generate ALL 3 documents with correct metablocks, status "draft".
""")
```

## Post-Execution Validation

| File | Required Checks |
|------|----------------|
| `marketing-strategy.md` | Has positioning statement, has channel strategy with 2+ channels |
| `landing-page-copy.md` | Has hero section with H1, has FAQ with 5+ items |
| `content-plan.md` | Has content calendar, has 15+ topic ideas |
| `ad-creatives-brief.md` | Has at least 2 ad copy variants |

## State Update, Logging, Output

1. Set `steps.build-marketing.status` = `"completed"`, set `completed_at`.
2. Set document statuses to `"draft"`: `marketing-strategy`, `landing-page-copy`, `content-plan`, `ad-creatives-brief`.
3. Log:
   ```
   [{timestamp}] [STATE] step build-marketing: in_progress → completed
   [{timestamp}] [DOCUMENT] marketing-strategy.md | status: empty → draft
   [{timestamp}] [DOCUMENT] landing-page-copy.md | status: empty → draft
   [{timestamp}] [DOCUMENT] content-plan.md | status: empty → draft
   [{timestamp}] [DOCUMENT] ad-creatives-brief.md | status: empty → draft
   ```
4. Output:
   ```
   [Command: /build-marketing]
   [Status: ✓ Complete]

   Documents created:
     ✓ marketing-strategy.md
     ✓ landing-page-copy.md
     ✓ content-plan.md
     ✓ ad-creatives-brief.md

   Next: Run /review to inspect documents, then /approve to proceed to design.
   ```
---
name: cascade-logic
description: Document dependency graph (DAG). Which docs feed into which. Fill order within each phase. Cascade update rules when upstream changes.
user-invocable: false
---

# Cascade Logic

The project's 39 document templates (plus 5 special files: 4 research files and development-plan, totaling 44 tracked in state) form a Directed Acyclic Graph (DAG).
Every document has upstream dependencies (what it reads) and downstream dependents (what reads it).
This skill defines the exact graph so agents know what order to fill docs and what to update when things change.

## The Full Dependency Graph

```
Phase 1-2: Idea + Validation
═══════════════════════════════════════════════════════

  (user input via /research-idea)
         │
         ▼
    idea-brief
         │
         ├──────────────────────────────────┐
         ▼                                  │
   competitor-analysis                      │
         │       ╲                          │
         │        ╲─────────────────────────┤
         │         ╲                        ▼
         │          ╲──────────────→ customer-research
         │                          (also reads: competitor-analysis)
         ▼                                  │
   market-research ←── also reads:          │
   (idea-brief, competitor-analysis)        │
         │                                  │
         └──────────────┬───────────────────┘
                        ▼
            validation-verdict ←── reads: competitor-analysis, market-research, customer-research
                        │
                        ▼

Phase 3: Product
═══════════════════════════════════════════════════════

  prd ←── reads: validation-verdict, customer-research, competitor-analysis
   │
   ├────────────┬────────────────────────────┐
   ▼            ▼                            ▼
  user-flows  pricing-business-rules    content-copy-doc
   │          (also reads: market-       (also reads:
   ▼           research, competitor-      pages-screens-map)
  pages-       analysis)
  screens-map
  (also reads:
   user-flows)

Phase 4: Marketing
═══════════════════════════════════════════════════════

  marketing-strategy ←── reads: prd, customer-research, competitor-analysis
            │
            ├──────────────┬──────────────────┐
            ▼              ▼                  ▼
     landing-page-copy  content-plan    ad-creatives-brief
     (also reads:       (also reads:    (also reads:
      prd,               customer-       landing-page-copy,
      content-copy-doc)  research)       customer-research)

Phase 5: Design
═══════════════════════════════════════════════════════

  design-system ←── reads: prd, pages-screens-map, landing-page-copy
         │
         ▼
     ui-ux-specs ←── also reads: pages-screens-map, user-flows, content-copy-doc

  design-decisions-log ←── standalone log, filled as decisions are made

Phase 6: Architecture
═══════════════════════════════════════════════════════

  technical-architecture ←── reads: prd, user-flows, pages-screens-map, design-system
            │
            ├──────────┬──────────┬──────────┬──────────┬──────────┐
            ▼          ▼          ▼          ▼          ▼          ▼
      frontend-  data-model  api-       dev-       security-  services-vendors-
      architecture            reference  conventions privacy-doc registry
            │          │          │                    │          │
            │          │          │                    │          ├────────────┐
            │          │          └── also reads:      │          ▼            ▼
            │          │              data-model,      │     deploy-guide  infrastructure-
            │          │              user-flows       │     (also reads:  plan (also reads:
            │          │                               │      services-    services-vendors-
            │          └── also reads: prd, user-flows │      vendors-reg) reg)
            │                                          │
            │          database-migrations-log ←── reads: data-model
            │          security-privacy-doc ←── also reads: data-model
            │
            └── reads: technical-architecture, pages-screens-map, design-system, ui-ux-specs

Phase 7: Growth
═══════════════════════════════════════════════════════

  growth-playbook ←── reads: marketing-strategy, prd
            │
            ├──────────┐
            ▼          ▼
     metrics-    experiments-log
     dashboard
     (also reads: prd)

  financial-tracker ←── reads: pricing-business-rules, services-vendors-registry
  user-feedback-tracker ←── reads: prd

Phase 7-9: Post-Launch Documents
═══════════════════════════════════════════════════════

These documents are NOT filled by the main build pipeline.
They are living documents filled and maintained post-launch:

Filling methods:
  → /update {doc-name}: Fill or update any snapshot/tracker document
  → /log experiment|issue|changelog: Append to log documents
  → /add-feature: Create entries in new-feature-prd
  → /maintain: Audit all documents for gaps and staleness

Recommended fill timing:
  → growth-playbook: After first users (before scaling marketing)
  → metrics-dashboard: After analytics setup (during /dev DEPLOY tasks)
  → financial-tracker: After Stripe integration (during /dev INTEGRATION tasks)
  → user-feedback-tracker: After launch (when feedback arrives)
  → user-facing-docs-faq: During /dev CONTENT tasks
  → roadmap: After launch (informed by user-feedback-tracker)
  → integrations-doc: When adding third-party integrations

Phase 8-9: Support + Expansion
═══════════════════════════════════════════════════════

  known-issues ←── standalone log
  changelog ←── standalone log
  user-facing-docs-faq ←── reads: prd, user-flows, content-copy-doc, security-privacy-doc
  roadmap ←── reads: prd, user-feedback-tracker, metrics-dashboard
  new-feature-prd ←── reads: roadmap, user-feedback-tracker, prd
  integrations-doc ←── reads: technical-architecture, api-reference, roadmap
```

## Fill Order Rules

### Rule 1: Within each phase, fill root document first

Each phase has ONE root document. Everything else branches from it.

```
Phase 1-2  root: idea-brief
Phase 3    root: prd
Phase 4    root: marketing-strategy
Phase 5    root: design-system
Phase 6    root: technical-architecture
Phase 7    root: growth-playbook
```

### Rule 2: Never fill a document before its dependencies are ≥ "draft"

```
if dependency.status == "empty":
    STOP → tell user to run the previous command first
    DO NOT attempt to fill the document with guesses
```

### Rule 3: Within a phase, siblings can be filled in any order

Once the root doc is filled, its children can often be filled in parallel — but check depends_on first.
Some siblings read each other (e.g., pages-screens-map reads user-flows, content-copy-doc reads pages-screens-map).

Example fill order in Phase 3: prd → user-flows → pages-screens-map → content-copy-doc, pricing-business-rules (parallel).
Example fill order in Phase 5: design-system → ui-ux-specs.

Rule: always follow the arrow direction in depends_on. If A is in B's depends_on, fill A before B.

## Cascade Update Rules

When an upstream document changes, downstream docs may become stale.

### Trigger: Upstream document updated

```
When document X is updated (status changes from "approved" to "draft"):

1. Find all documents that list X in their depends_on
2. For each downstream document Y:
   a. If Y.status == "approved" → set Y.status = "needs_update"
   b. If Y.status == "draft" → leave as "draft" (it hasn't been reviewed yet anyway)
   c. If Y.status == "empty" → leave as "empty" (nothing to update)
3. Log cascade: [TIMESTAMP] [STATE] cascade_update | trigger: X | affected: [list of Y]
4. Tell user: "Document X was updated. These downstream docs may need updating: [list]"
```

### What "needs_update" means

The document's content is based on an older version of its upstream.
Agent should re-read the upstream document and patch the downstream, preserving sections that don't depend on the changed content.

### Resolving "needs_update"

Use `/update {doc-name}` to resolve. The resolution flow:

1. `/update` detects the document has status `"needs_update"` in project-state.json
2. It identifies which upstream document changed (from actions.log cascade entry or by checking which `depends_on` documents were recently modified)
3. Owner agent re-reads the changed upstream and compares with current content
4. If upstream change affects this document → patch affected sections, increment version
5. If upstream change does NOT affect this document → no content change needed (false alarm)
6. Either way, set status to `"draft"` (goes through /review → /approve again)
7. If the patch itself would affect further downstream docs, cascade continues

To resolve all stale documents at once, run `/maintain` — it audits every document with `needs_update` status.

### Cascade depth

Cascades propagate recursively. If idea-brief changes:
1. competitor-analysis, market-research, customer-research → needs_update (direct dependents)
2. validation-verdict → needs_update (depends on competitor-analysis, market-research, customer-research)
3. prd → needs_update (depends on validation-verdict, customer-research, competitor-analysis)
4. Everything downstream of prd → needs_update

This is the nuclear option. In practice, most updates are small and only affect 1-2 levels.
Agent should assess: "Did the change in X actually affect what Y says?" If no, skip the cascade for Y.

## Frozen Documents

Documents with type "frozen" (idea-brief, validation-verdict, dev-conventions) are filled once and not updated.

If the user wants to change a frozen doc after approval:
1. Warn: "This document is frozen. Changing it will cascade updates to N downstream docs."
2. Require explicit /approve after the change
3. Then run cascade

## Quick Reference: Document → Dependencies

```
Document                │ Reads (depends_on)
────────────────────────┼──────────────────────────────────────
idea-brief              │ user input
competitor-analysis     │ idea-brief
ip-registry             │ (standalone log)
market-research         │ idea-brief, competitor-analysis
customer-research       │ idea-brief, competitor-analysis
validation-verdict      │ market-research, customer-research, competitor-analysis
prd                     │ validation-verdict, customer-research, competitor-analysis
user-flows              │ prd
pages-screens-map       │ prd, user-flows
content-copy-doc        │ prd, pages-screens-map
pricing-business-rules  │ prd, market-research, competitor-analysis
marketing-strategy      │ prd, customer-research, competitor-analysis
landing-page-copy       │ marketing-strategy, prd, content-copy-doc
content-plan            │ marketing-strategy, customer-research
ad-creatives-brief      │ marketing-strategy, landing-page-copy, customer-research
design-system           │ prd, pages-screens-map, landing-page-copy (solo mode: without landing-page-copy)
ui-ux-specs             │ design-system, pages-screens-map, user-flows, content-copy-doc
design-decisions-log    │ (standalone log)
technical-architecture  │ prd, user-flows, pages-screens-map, design-system
frontend-architecture   │ technical-architecture, pages-screens-map, design-system, ui-ux-specs
data-model              │ technical-architecture, prd, user-flows
api-reference           │ technical-architecture, data-model, user-flows
dev-conventions         │ technical-architecture
deploy-guide            │ technical-architecture, services-vendors-registry
services-vendors-registry   │ technical-architecture
infrastructure-plan     │ technical-architecture, services-vendors-registry
database-migrations-log │ data-model
security-privacy-doc    │ technical-architecture, data-model
growth-playbook         │ marketing-strategy, prd
metrics-dashboard       │ growth-playbook, prd
experiments-log         │ growth-playbook
financial-tracker       │ pricing-business-rules, services-vendors-registry
user-feedback-tracker   │ prd
known-issues            │ (standalone log)
changelog               │ (standalone log)
user-facing-docs-faq    │ prd, user-flows, content-copy-doc, security-privacy-doc
roadmap                 │ prd, user-feedback-tracker, metrics-dashboard
new-feature-prd         │ roadmap, user-feedback-tracker, prd
integrations-doc        │ technical-architecture, api-reference, roadmap
```

Note: Research files (competitors-raw, market-raw, audience-raw, pricing-raw) and development-plan
are tracked in project-state.json but are not part of the 39-document DAG above.
They have no depends_on/feeds_into relationships — they are raw input files.

## Document Ownership

This table is used by /review and /update to determine which agent to delegate edits to.

```
Document                │ Owner Agent
────────────────────────┼──────────────────
idea-brief              │ product-architect
competitor-analysis     │ product-architect
ip-registry             │ product-architect
market-research         │ product-architect
customer-research       │ product-architect
validation-verdict      │ product-architect
prd                     │ product-architect
user-flows              │ product-architect
pages-screens-map       │ product-architect
content-copy-doc        │ content-writer
pricing-business-rules  │ product-architect
marketing-strategy      │ marketer
landing-page-copy       │ content-writer
content-plan            │ content-writer
ad-creatives-brief      │ content-writer
design-system           │ designer
ui-ux-specs             │ designer
design-decisions-log    │ designer
technical-architecture  │ tech-architect
frontend-architecture   │ frontend-developer
data-model              │ backend-developer
api-reference           │ backend-developer
dev-conventions         │ tech-architect
deploy-guide            │ devops
services-vendors-registry   │ devops
database-migrations-log │ backend-developer
security-privacy-doc    │ devops
infrastructure-plan     │ devops
growth-playbook         │ marketer
metrics-dashboard       │ marketer
financial-tracker       │ product-architect
experiments-log         │ marketer
user-feedback-tracker   │ product-architect
known-issues            │ maintainer
changelog               │ maintainer
user-facing-docs-faq    │ content-writer
roadmap                 │ product-architect
new-feature-prd         │ product-architect
integrations-doc        │ tech-architect
```

## Solo Mode Dependencies

In solo mode (`mode: "solo"` in project-state.json), the following documents do NOT exist and must be excluded from dependency checks:

**Skipped documents** (belong to skipped steps):
- Phase 1: `competitor-analysis`, `ip-registry` (do not exist in solo mode)
- Note: `idea-brief` DOES exist in solo mode — created by `/quick-start` with status "approved". Always read it for context.
- Phase 2: `market-research`, `customer-research`, `validation-verdict`
- Phase 4: `marketing-strategy`, `landing-page-copy`, `content-plan`, `ad-creatives-brief`

**Affected dependencies in solo mode:**
```
prd                     │ (no upstream — built from user description via /quick-start)
pricing-business-rules  │ prd (without market-research, competitor-analysis)
design-system           │ prd, pages-screens-map (without landing-page-copy)
growth-playbook         │ prd (without marketing-strategy)
```

Rule: when checking dependencies, if a dependency document belongs to a skipped step, skip that dependency. Do NOT fail or warn — it is expected.

## Feature Cascade

When `/feature` updates documents as part of a feature addition:
1. Feature spec is added to `new-feature-prd.md`
2. Affected documents are identified (which docs need changes for this feature)
3. Each affected document is updated via `/update` — standard cascade-logic applies
4. New development tasks are appended to `development-plan.md`

The cascade from `/feature` uses the same rules as `/update` — no special logic needed.

## Anti-Patterns

```
❌ Filling a document before its dependencies are at least "draft" status
❌ Ignoring cascade warnings when updating an upstream document
❌ Cascading through the entire graph for a minor typo fix — assess actual impact first
❌ Filling phase-7+ docs during the main build pipeline — they are post-launch living docs
❌ Delegating document edits to the wrong agent — always check the ownership table above
❌ Changing the dependency graph without updating this skill — this is the single source of truth
❌ Checking dependencies for skipped-step documents in solo mode — they don't exist, skip them
```
---
description: Fill 6 documents for phases 1-2 (Idea + Validation) using research data and user input.
---

# /build-idea

## Pre-flight Checks

1. Read `.claude/state/project-state.json`.
2. Verify `current_step` is `"build-idea"`. If not — stop: "Current step is {current_step}."
3. Verify `steps.research-idea.status` is `"approved"`. If not:
   - If `"completed"` — tell user: "Research is done but not approved. Run /review then /approve first."
   - If anything else — tell user: "Run /research-idea first."
4. Verify research files exist: `research/competitors-raw.md`, `research/market-raw.md`, `research/audience-raw.md`, `research/pricing-raw.md`. If missing — stop.

## Mark Step In Progress

If `steps.build-idea.status` is `"not_started"`:
1. Set `steps.build-idea.status` = `"in_progress"`
2. Set `steps.build-idea.started_at` = ISO timestamp
3. Log: `[{timestamp}] [STATE] step build-idea: not_started → in_progress`

## Context Loading

Read and hold in context:
1. `research/competitors-raw.md` — competitor data
2. `research/market-raw.md` — market data
3. `research/audience-raw.md` — audience data
4. `.claude/state/project-state.json` → `user_idea` field
5. Document templates from `.claude/skills/document-templates/SKILL.md` for all 6 target docs

## Execution — Delegate to Product Architect Agent

Use the Agent tool to spawn the product-architect subagent:

```
Agent(subagent_type="product-architect", prompt="""
You are building Phase 1-2 documents for a SaaS project.

<context>
User idea: {user_idea from state}

Research data is available in:
- research/competitors-raw.md
- research/market-raw.md
- research/audience-raw.md

Read ALL research files first before asking any questions.
</context>

<task>
Build these 6 documents in CASCADE ORDER (each feeds the next):

1. `docs/phase-1-idea/idea-brief.md` (frozen)
   ← From: user idea + research
   → One-sentence description, problem, target user, solution, UVP, revenue model, success criteria

2. `docs/phase-1-idea/competitor-analysis.md` (snapshot)
   ← From: research/competitors-raw.md
   → Structured comparison table, feature matrix, opportunity gaps

3. `docs/phase-1-idea/ip-registry.md` (log)
   ← From: idea-brief
   → Product name options, domain availability, social handles, trademarks

4. `docs/phase-2-validation/market-research.md` (snapshot)
   ← From: research/market-raw.md
   → TAM/SAM/SOM with sources, growth trends, demand signals

5. `docs/phase-2-validation/customer-research.md` (snapshot)
   ← From: research/audience-raw.md
   → 2-3 personas, pain points with quotes, current solutions, WTP signals

6. `docs/phase-2-validation/validation-verdict.md` (frozen)
   ← From: market-research + customer-research
   → GO/NO-GO scorecard (market size, competition, differentiation, feasibility, revenue) 1-5 each

BEFORE generating documents, ask the user clarifying questions (max 6, prefer closed A/B/C format).
Follow the question-strategy skill pattern: propose options based on research, don't ask open-ended.

Questions to cover:
- Target segment priority (research shows multiple — which first?)
- Positioning vs competitors (cheaper / better UX / niche / feature gap?)
- Unique angle (what's the one differentiator?)
- Geography (global / specific region / language?)
- Team size (solo / with co-founder / team?)
- Revenue goal (lifestyle $5K/mo / growth $50K+ / scale $500K+?)

After user answers, generate ALL 6 documents following their templates exactly.
Each document MUST have the correct metablock with status "draft".
No sections left empty. No TBD. Flag assumptions with [ASSUMPTION] tag.
</task>
""")
```

## Post-Execution Validation

Check all 6 documents exist and have correct structure:

| File | Required Checks |
|------|----------------|
| `docs/phase-1-idea/idea-brief.md` | Has metablock, has "Problem Statement" section |
| `docs/phase-1-idea/competitor-analysis.md` | Has comparison table with 5+ rows |
| `docs/phase-1-idea/ip-registry.md` | Has metablock, at least product name listed |
| `docs/phase-2-validation/market-research.md` | Has TAM/SAM/SOM section with numbers |
| `docs/phase-2-validation/customer-research.md` | Has at least 2 persona sections |
| `docs/phase-2-validation/validation-verdict.md` | Has GO/NO-GO decision and scorecard |

If validation fails — log error, tell user which docs need fixes, do NOT update state.

## State Update (on success)

1. Update `project-state.json`:
   - `steps.build-idea.status` = `"completed"`
   - `steps.build-idea.completed_at` = ISO timestamp
   - For each of the 6 documents: set `documents.{id}.status` = `"draft"`
2. Append to `actions.log`:
   ```
   [{timestamp}] [COMMAND] /build-idea started
   [{timestamp}] [QUESTION] product-architect asked {N} questions | step: build-idea
   [{timestamp}] [DOCUMENT] idea-brief.md | status: empty → draft
   [{timestamp}] [DOCUMENT] competitor-analysis.md | status: empty → draft
   [{timestamp}] [DOCUMENT] ip-registry.md | status: empty → draft
   [{timestamp}] [DOCUMENT] market-research.md | status: empty → draft
   [{timestamp}] [DOCUMENT] customer-research.md | status: empty → draft
   [{timestamp}] [DOCUMENT] validation-verdict.md | status: empty → draft
   [{timestamp}] [AGENT] product-architect completed | documents: 6 | command: build-idea
   [{timestamp}] [STATE] step build-idea: in_progress → completed
   ```

## Output to User

```
[Command: /build-idea]
[Status: ✓ Complete — 6 documents created]

Phase 1 — Idea:
  ✓ idea-brief.md
  ✓ competitor-analysis.md
  ✓ ip-registry.md

Phase 2 — Validation:
  ✓ market-research.md
  ✓ customer-research.md
  ✓ validation-verdict.md → {GO/NO-GO}

Next: Run /review to inspect documents, then /approve to proceed.
```
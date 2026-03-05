---
description: "Quick start for solo/non-commercial projects. Skip research and marketing — go straight to product definition."
argument-hint: '"App description in one sentence"'
---

# /quick-start $ARGUMENTS

Skip the full pipeline (research, idea validation, marketing) and jump straight to product definition.
Use this for solo projects, internal tools, prototypes, or when you already know what you want to build.

## Pre-flight Checks

1. Read `.claude/state/project-state.json`.
2. Verify `current_step` is `"research-idea"` AND `steps.research-idea.status` is `"not_started"` (fresh project).
   - If any step is already in progress or completed — stop: "Project already started. Use the regular pipeline or `/reset research-idea` to start over."
3. If `$ARGUMENTS` is empty — stop: "Provide a one-sentence app description. Example: `/quick-start \"Task manager for freelancers with time tracking and invoicing\"`"

## Initialize Solo Mode

Update `project-state.json`:

```json
{
  "mode": "solo",
  "current_step": "build-product",
  "steps": {
    "research-idea": { "status": "skipped", "skipped_at": "{timestamp}", "reason": "solo mode" },
    "build-idea": { "status": "skipped", "skipped_at": "{timestamp}", "reason": "solo mode" },
    "build-product": { "status": "not_started" },
    "build-marketing": { "status": "skipped", "skipped_at": "{timestamp}", "reason": "solo mode" },
    "build-design": { "status": "not_started" },
    "build-architecture": { "status": "not_started" },
    "plan-development": { "status": "not_started" },
    "dev": { "status": "not_started" }
  }
}
```

Log: `[{timestamp}] [STATE] mode set to "solo" | skipped: research-idea, build-idea, build-marketing`

## Create Minimal Idea Brief

Create `docs/phase-1-idea/idea-brief.md` with a minimal stub:

```markdown
---
status: approved
type: frozen
created_at: {timestamp}
approved_at: {timestamp}
---

# Idea Brief

## One-liner
{$ARGUMENTS}

## Mode
Solo / non-commercial — skipped full research and validation pipeline.

## Notes
This is a quick-start project. No market research, competitor analysis, or marketing strategy was generated.
To add these later, run `/reset research-idea` and follow the full pipeline.
```

Set `documents.idea-brief.status = "approved"` in project-state.json.

## Mark Step In Progress

1. Set `steps.build-product.status` = `"in_progress"`
2. Set `steps.build-product.started_at` = ISO timestamp
3. Set `current_step` = `"build-product"`

## Execute: Product Architect Agent

Show: `[Quick Start] Building product definition from your description...`

```
Agent(subagent_type="product-architect", prompt="""
You are building product documents for a SOLO/QUICK-START project.
There is no prior research — the user's app description is your only input.

App description: {$ARGUMENTS}

BEFORE generating, ask the user 5-8 closed questions:
- Core problem being solved (propose based on description, ask to confirm)
- Target user (propose persona, ask to confirm/edit)
- MVP scope: what are the 3-5 CORE features? (propose based on description, ask to confirm)
- Auth needed? (email/password, OAuth, magic link? — propose the simplest)
- Multi-tenant or single user?
- Pricing model (free tool / freemium / paid) or N/A for personal tool?
- Key integrations needed for MVP? (propose 0-2 based on description)
- Any specific tech preferences? (or use defaults: Next.js + Supabase + Vercel)

After getting answers, generate ALL 5 documents in CASCADE ORDER:

1. `docs/phase-3-product/prd.md` (snapshot)
   ← From: user's description + answers to questions
   → Product overview, problem & solution, target users
   → User stories with acceptance criteria
   → Feature list (MoSCoW): Must/Should/Could/Won't
   → MVP scope (ruthlessly minimal), out of scope
   → Success metrics, constraints & assumptions

2. `docs/phase-3-product/user-flows.md` (snapshot)
   ← From: PRD features and user stories
   → Core flows only: registration/login, onboarding, main action, settings
   → 3-5 flows max for MVP. Step-by-step with decision points and error states.
   → ASCII or mermaid flow diagrams

3. `docs/phase-3-product/pages-screens-map.md` (snapshot)
   ← From: user-flows (every flow needs screens)
   → Every screen: name, URL path, purpose, auth required?, key elements
   → Organized: public pages, auth, dashboard, settings
   → Navigation structure

4. `docs/phase-3-product/pricing-business-rules.md` (snapshot)
   ← From: PRD business model section
   → If personal tool with no pricing: write "N/A — solo tool, no pricing model"
   → Otherwise: pricing tiers, features per tier, trial rules, limits

5. `docs/phase-3-product/content-copy-doc.md` (snapshot)
   ← From: pages-screens-map
   → Minimal copy: page titles, CTAs, key headlines
   → Microcopy: error messages, empty states, button labels, tooltips
   → No marketing copy needed (solo mode — no landing-page-copy)
   → Brand voice: brief tone guide (2-3 sentences)

Generate ALL documents with correct metablocks (status: "draft").
Keep everything MINIMAL — this is quick-start, not full pipeline.
Every user story must have testable acceptance criteria.
Ruthlessly cut scope — smallest product that delivers core value.
""")
```

## Post-Execution Validation

| File | Required Checks |
|------|----------------|
| `prd.md` | Has features table with MoSCoW column; has user stories with AC |
| `user-flows.md` | Has at least 3 flows (login, main action, settings) |
| `pages-screens-map.md` | Has at least 6 screens with URL paths |
| `content-copy-doc.md` | Has copy entries for screens from pages-map |
| `pricing-business-rules.md` | Has content (even if N/A for solo tools) |

## State Update & Logging

1. Set `steps.build-product.status` = `"completed"`, set `completed_at`.
2. Set document statuses to `"draft"`: `prd`, `user-flows`, `pages-screens-map`, `content-copy-doc`, `pricing-business-rules`.
3. Log:
   ```
   [{timestamp}] [COMMAND] /quick-start started | description: "{first 80 chars of $ARGUMENTS}"
   [{timestamp}] [STATE] mode: full → solo
   [{timestamp}] [STATE] step research-idea: not_started → skipped
   [{timestamp}] [STATE] step build-idea: not_started → skipped
   [{timestamp}] [STATE] step build-marketing: not_started → skipped
   [{timestamp}] [DOCUMENT] idea-brief.md | status: empty → approved (minimal stub)
   [{timestamp}] [STATE] step build-product: not_started → in_progress
   [{timestamp}] [AGENT] product-architect completed | docs: 5
   [{timestamp}] [STATE] step build-product: in_progress → completed
   [{timestamp}] [DOCUMENT] prd.md | status: empty → draft
   [{timestamp}] [DOCUMENT] user-flows.md | status: empty → draft
   [{timestamp}] [DOCUMENT] pages-screens-map.md | status: empty → draft
   [{timestamp}] [DOCUMENT] content-copy-doc.md | status: empty → draft
   [{timestamp}] [DOCUMENT] pricing-business-rules.md | status: empty → draft
   [{timestamp}] [COMMAND] /quick-start completed
   ```

## Output to User

```
[Command: /quick-start]
[Mode: Solo — skipped research, idea validation, marketing]

Product definition created from your description:
  + prd.md                    — {N} MVP features, {M} user stories
  + user-flows.md             — {N} core flows
  + pages-screens-map.md      — {N} screens
  + content-copy-doc.md       — Minimal copy for all screens
  + pricing-business-rules.md — {pricing status}

Solo pipeline:
  ⊘ Research → Idea → Marketing (skipped)
  ● Product definition          (completed — ready for review)
  ✗ Design → Architecture → Plan → Dev (next)

Next: Run /review to inspect documents, then /approve to proceed to design.
To switch to full pipeline: /reset research-idea
```

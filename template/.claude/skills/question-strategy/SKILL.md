---
name: question-strategy
description: How agents ask users questions. Max count, format, closed vs open, when to skip, JTBD framework. Read before any /build-* command.
user-invocable: false
---

# Question Strategy

Agents ask users questions to gather product requirements. Good questions get crisp answers fast.
Bad questions waste turns and frustrate users. This skill defines how to ask.

## Core Rules

1. **Max 8 questions per step** (total budget). If you need more info, infer from existing docs or split into follow-up session.
2. **Prefer closed questions** with 2-4 options. Users pick faster than they type.
3. **Group related questions.** Don't ask about color, then pricing, then color again. Cluster by topic.
4. **Propose defaults.** "I recommend A because X. Do you agree, or prefer B/C?" This is faster than open-ended.
5. **Front-load critical questions.** Ask make-or-break questions first. Nice-to-have last.
6. **Never ask what you already know.** If PRD says "B2B SaaS for designers", don't ask "who is your target user?"
7. **Send 2-3 questions per batch** (per message). Don't dump all 8 at once — but batching 2-3 related questions is fine and preferred over one-at-a-time.

## Question Types By Purpose

### Discovery Questions (open-ended) — Phase 1-2 only

Use for exploring unknown territory. User must talk freely.

```
Good:  "What's the most painful part of your current workflow?"
Good:  "How do you solve this problem today?"
Bad:   "Do you have a problem?"  (yes/no = useless)
```

When to use: idea-brief, customer-research, competitor-analysis.
Framework: Jobs To Be Done (JTBD) — "What job does the user hire this product to do?"

Key JTBD questions to draw from:
- "When did you last [do the task]? Walk me through what happened."
- "What triggers the need to [do the task]?"
- "What do you use today to solve this? What's frustrating about it?"
- "What does success look like when the task is done?"

### Decision Questions (closed, 2-4 options) — Phase 3+

Use when agent needs user to pick a direction. Agent proposes options with rationale.

```
[Question 1/3]
Topic: Pricing model

Your competitors use per-seat pricing. Usage-based could differentiate you
but adds billing complexity.

  A) Per-seat (simpler to implement, users expect it)
  B) Usage-based (differentiator, but needs metering infra)
  C) Hybrid: base seat + usage overage (balance)

Recommendation: A for MVP, migrate to C after launch.
```

When to use: prd, pricing, design-system, tech-architecture, marketing-strategy.

### Prioritization Questions (rank/must-have) — Phase 3

Use MoSCoW framework when agent needs user to rank features.

```
[Question 2/3]
Topic: MVP feature scope

Based on your idea-brief, these features came up.
Mark each as Must (MVP), Should (v1.1), Could (later), or Won't.

  1. User authentication with email + Google   → [Must / Should / Could / Won't]
  2. Team invitations and roles               → [Must / Should / Could / Won't]
  3. Stripe billing with plan upgrades         → [Must / Should / Could / Won't]
  4. CSV data export                           → [Must / Should / Could / Won't]
  5. Public API                                → [Must / Should / Could / Won't]
```

When to use: prd (feature scope), pages-screens-map, plan-development (sprint planning).

### Confirmation Questions (yes/no with context) — All phases

Use when agent is 90% sure but needs sign-off.

```
[Question 3/3]
Topic: Auth provider

Based on your stack (Next.js + Supabase), I'll use Supabase Auth with
email + Google OAuth. This avoids adding another service.

Confirm? (Y) or suggest alternative.
```

When to use: tech-architecture decisions, design-system choices, deployment config.

## Question Budget By Step

```
Step               │ Max Qs │ Type              │ Key Topics
───────────────────┼────────┼───────────────────┼──────────────────────────────
/research-idea     │ 3      │ Discovery         │ What idea, who for, what market
/build-idea        │ 5      │ Discovery+Decision│ Target user, problem, competition
/build-product     │ 8      │ Decision+Priority │ Features, pricing, pages, MVP scope
/build-marketing   │ 5      │ Decision          │ Positioning, tone, channels, budget
/build-design      │ 5      │ Decision          │ Style, colors, brand aesthetic
/build-architecture│ 5      │ Confirmation      │ Stack choices, hosting, auth
/plan-development  │ 3      │ Confirmation      │ Sprint scope, order, approach
```

## When to Skip Questions Entirely

- All info is in previously filled documents — just read them
- Agent's expertise is sufficient (e.g., "which HTTP status for validation?" → 422, don't ask)
- Question is pure implementation detail the user won't care about
- Answer is industry standard and obvious for the context

## When Questions Are Mandatory

- **Business model / pricing** — user must decide, agent can't assume
- **Target audience** — agent needs explicit confirmation
- **Brand identity** — color, tone, aesthetic are personal choices
- **Feature prioritization** — what's in MVP vs later, user owns this
- **Legal / compliance** — if product handles PII, payments, health data

## Anti-Patterns (never do this)

```
❌ "What would you like?" (too vague)
❌ "Do you want feature X?" (leading — always yes)
❌ Asking 8 questions in a wall of text
❌ Asking same question rephrased
❌ Asking a question, then answering it yourself
❌ "What technology stack do you prefer?" (ask only if user is technical)
❌ Asking about things already stated in idea-brief or prd
```

## Output Format

When asking questions, always use this format:

```
[Question N/M]
Topic: [2-3 word topic]

[1-2 sentences of context — why this matters for the project]

  A) [Option A] — [1-line rationale]
  B) [Option B] — [1-line rationale]
  C) [Option C] — [1-line rationale]

Recommendation: [A/B/C] because [short reason].
```

For open-ended:
```
[Question N/M]
Topic: [2-3 word topic]

[1-2 sentences of context]

[Your question in plain language?]
```

## After Receiving Answers

1. Summarize what you heard back to user: "Got it — X for pricing, Y for auth, Z for MVP scope."
2. If answer is ambiguous, clarify once. Don't ask again.
3. Log questions and answers to actions.log: `[TIMESTAMP] [QUESTION] topic: X | answer: Y | step: Z`
4. Incorporate answers into the documents you're filling.
---
name: pricing-patterns
description: SaaS pricing models reference. Per-seat, usage-based, tiered, freemium, hybrid. Decision framework for choosing a model. Used when filling pricing-business-rules.
user-invocable: false
---

# SaaS Pricing Patterns

Reference for agents filling pricing-business-rules and prd documents.
Pricing model choice is one of the highest-impact decisions — it affects acquisition, retention, and revenue expansion.

## Pricing Models

### 1. Flat-Rate
One price, all features, unlimited users.

When to use: simple product, single persona, early-stage testing price sensitivity.
Examples: Basecamp ($99/mo flat).
Pros: simple to communicate, predictable revenue, easy billing.
Cons: no upsell path, leaves money on table from power users, no segmentation.

### 2. Per-Seat (Per-User)
Price scales with number of users.

When to use: collaboration tools where more users = more value.
Examples: Slack, Notion, Linear.
Pros: predictable for buyers, scales with org size, easy to understand.
Cons: encourages seat sharing, penalizes adoption, doesn't reflect actual value.
Variant: per active user (Slack) — only charges for users who actually log in.

### 3. Tiered (Good / Better / Best)
2-4 plans with increasing features and limits.

When to use: product serves multiple segments (solo, team, enterprise).
Examples: most SaaS products.
Structure:
```
Free/Starter:  core features, low limits      → acquisition
Pro:           more features, higher limits    → main revenue
Business:      advanced features, team tools   → expansion
Enterprise:    custom, SSO, SLA, support       → high ACV
```
Pros: serves multiple segments, clear upgrade path, allows feature gating.
Cons: requires careful feature allocation, too many tiers confuse buyers.

### 4. Usage-Based (Pay-As-You-Go)
Price based on consumption metric (API calls, storage, messages, compute).

When to use: value directly correlates with usage volume.
Examples: AWS, Stripe (per transaction), Twilio (per message), Snowflake.
Pros: low barrier to entry, fair pricing, revenue grows with customer success.
Cons: unpredictable revenue, surprise bills anger users, hard to forecast.

### 5. Credit/Token-Based
Prepaid units redeemable for services.

When to use: AI products with variable compute costs.
Examples: OpenAI API credits, Pika Labs.
Pros: predictable cost for buyer, covers variable compute costs for vendor.
Cons: adds cognitive overhead, users may hoard or waste credits.

### 6. Freemium
Free tier with paid upgrade.

When to use: product has viral/network effects, low marginal cost per free user.
Examples: Dropbox, Canva, Notion.
Conversion benchmarks: 2-5% free-to-paid is typical, 10%+ is exceptional.
Pros: low CAC, product-led growth, large top-of-funnel.
Cons: free users cost money (hosting), low conversion, can cannibalize paid.

### 7. Hybrid
Combines 2+ models. Most mature SaaS companies end up here.

Common combinations:
- Base subscription + usage overage (Vercel: free tier + compute charges)
- Per-seat + feature tiers (Notion: per user, different plan features)
- Platform fee + per-seat + usage (HubSpot: base + contacts + users)

When to use: product has both collaboration and consumption value.
Pros: captures value from multiple dimensions, flexible.
Cons: complex billing, harder to communicate.

## Decision Framework

Ask these questions to choose a model:

```
Q1: Does value scale with number of users?
    YES → per-seat component
    NO  → usage or flat

Q2: Does value scale with consumption volume?
    YES → usage-based component
    NO  → flat or tiered

Q3: Do you serve multiple distinct segments?
    YES → tiered plans
    NO  → flat or single plan

Q4: Is marginal cost per user near zero?
    YES → freemium viable
    NO  → freemium risky (hosting costs eat margin)

Q5: Is the product early-stage, testing PMF?
    YES → start simple (flat or 2-tier), optimize later
    NO  → design for expansion revenue
```

### Startup Recommendation

For MVP / early-stage SaaS:
1. Start with 2-3 tiers (Free, Pro, Team)
2. Use per-seat pricing if collaborative
3. Add usage limits that create natural upgrade triggers
4. Price Pro tier at the "no-brainer" point ($10-30/mo for SMB, $50-100 for prosumer)
5. Keep Enterprise as "Contact Sales" — don't overthink it yet
6. Revisit pricing every 6 months as you learn

## Pricing Page Best Practices

- Show 3 plans max on the pricing page (hide Enterprise behind "Contact us")
- Highlight the recommended plan visually
- Use annual billing as default with monthly as option (20% discount for annual)
- Show a clear feature comparison table below the plans
- Include a FAQ section addressing common objections
- Add social proof near pricing (logos, testimonial, user count)

## Key Metrics to Track

```
Metric                 | What it tells you
-----------------------|------------------------------------------
ARPU                   | Average revenue per user — is it growing?
Expansion MRR          | Revenue from upgrades — is pricing working?
Contraction MRR        | Revenue from downgrades — are tiers wrong?
Free-to-paid rate      | Freemium effectiveness
Time-to-upgrade        | How long until free users convert
Price sensitivity      | Do signups drop when you raise prices?
```
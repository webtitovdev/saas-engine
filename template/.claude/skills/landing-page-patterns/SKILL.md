---
name: landing-page-patterns
description: SaaS landing page structure, sections, copy formulas, and conversion patterns. Reference for landing-page-copy and ad-creatives-brief docs.
user-invocable: false
---

# Landing Page Patterns

Reference for agents filling landing-page-copy and ad-creatives-brief documents.

## Standard Section Order

Every SaaS landing page follows this section flow top-to-bottom:

```
1. Hero Section          — headline, subheadline, CTA, product visual
2. Social Proof Bar      — client logos, "trusted by X companies", ratings
3. Problem Statement     — pain the user feels today
4. Solution Overview     — how the product solves it (benefits, not features)
5. Feature Showcase      — 3-4 key features with visuals/screenshots
6. How It Works          — 3 steps to get started
7. Testimonials          — customer quotes with names, photos, companies
8. Pricing               — 2-3 tiers (or link to pricing page)
9. FAQ                   — 5-7 common objections answered
10. Final CTA            — repeat hero CTA with urgency
11. Footer               — links, legal, social
```

Not every section is mandatory for MVP. Minimum viable landing page: Hero + Social Proof + Features + CTA.

## Hero Section Rules

The hero wins or loses the visitor in 5 seconds. Rules:

**Headline (H1):**
- Max 8 words (44 characters)
- Focus on outcome, not feature
- BAD: "AI-Powered Project Management Platform"
- GOOD: "Ship Projects 2x Faster"
- Formula: [Verb] + [Desired Outcome] + [Qualifier]

**Subheadline:**
- 1-2 sentences expanding the headline
- Explain what the product does and for whom
- Formula: "[Product] helps [audience] [achieve outcome] by [mechanism]"

**CTA Button:**
- One primary CTA above the fold. Single CTA removes choice overload.
- Action verb + value: "Start Free Trial", "Get Demo", "Try Free"
- Contrast color — nothing else on page should be same color
- Match CTA to intent: "Get Demo" for enterprise, "Start Free Trial" for self-serve
- Avoid vague text like "Get Started" or "Learn More" as primary CTA

**Visual:**
- Product screenshot or UI preview (not stock photos)
- 75% of SaaS sites use a featured image in hero
- Alternative: short demo video or animation (autoplay, muted, looped)
- ~25% of SaaS pages use no hero image at all — valid if copy is strong

## Social Proof Patterns

Only 54% of SaaS landing pages include testimonials. This is a missed opportunity — 83% of users trust peer recommendations.

Types of social proof (use 2-3 types, not all):
- Client logos: 4-6 recognizable logos in a horizontal bar
- User count: "Trusted by 10,000+ teams"
- Ratings: G2/Capterra/Trustpilot badges with star rating
- Testimonials: real name + photo + company + specific result
- Case study metrics: "Reduced churn by 34%" with attribution
- Press mentions: "As seen in TechCrunch, Forbes..."

Placement rules:
- Logo bar: immediately below hero
- Testimonials: after feature showcase (mid-page)
- Ratings badges: near CTA buttons
- Place social proof close to decision points (near CTAs)

Testimonial format:
```
"[Specific result or quote under 30 words]"
— [Full Name], [Title], [Company]
[Photo]
```

BAD testimonial: "Great product, love it!"
GOOD testimonial: "We cut onboarding time from 2 weeks to 3 days."

## Copy Formulas

### Problem-Agitation-Solution (PAS)
1. Problem: "Tired of losing deals because your team can't find the right doc?"
2. Agitate: "Every hour searching is an hour not selling."
3. Solution: "Acme organizes everything so your team closes faster."

### Before-After-Bridge (BAB)
1. Before: "Your team wastes 5 hours/week on status meetings."
2. After: "Imagine getting that time back — automatically."
3. Bridge: "Acme syncs progress across tools so everyone stays aligned."

### Feature-Advantage-Benefit (FAB)
Use for feature showcase section:
- Feature: what it does ("Real-time collaboration")
- Advantage: why it matters ("No more version conflicts")
- Benefit: outcome for user ("Ship designs 40% faster")

Write benefits, not features. Every feature statement must answer "so what?".

## How It Works Section

Always 3 steps. More than 3 feels complex. Format:

```
Step 1: [Simple action]     — "Connect your tools"
Step 2: [Product does magic] — "We organize everything automatically"
Step 3: [User gets value]    — "Find any document in seconds"
```

Each step: icon + short title + 1 sentence description.

## Pricing Section on Landing Page

If including pricing on landing page (recommended for self-serve):
- Show 2-3 tiers max
- Highlight recommended tier visually (border, badge, color)
- Annual billing as default with monthly toggle (show 20% discount)
- Always show a free or low-cost entry point
- Enterprise tier: "Contact Sales" instead of price

If NOT including pricing (complex enterprise):
- Link to dedicated pricing page
- Or show "Starting at $X/mo" to anchor expectations

## FAQ Section

Answer objections, not random questions. Common SaaS objections:
- "Is there a free trial?" → Yes, X days, no credit card
- "Can I cancel anytime?" → Yes, no contracts
- "Is my data secure?" → SOC 2, encryption, etc.
- "Does it integrate with X?" → List key integrations
- "How is this different from [competitor]?" → Key differentiator
- "What if I need help?" → Support channels, response time

## CTA Strategy

- One primary CTA repeated 2-3 times on page (hero, mid-page, bottom)
- All CTA buttons point to same action (don't split attention)
- Secondary CTA allowed only if clearly subordinate: "Watch Demo" link next to "Start Free Trial" button
- Contrasting CTA button color improves conversion up to 34%
- Below CTA: micro-copy reducing anxiety ("No credit card required", "Free 14-day trial", "Cancel anytime")

## Mobile Rules

Over 60% of SaaS traffic starts on mobile.
- Stack content vertically (no side-by-side in hero)
- CTA button full width on mobile
- Reduce images, prioritize load speed
- Sticky CTA bar at bottom on scroll
- Touch targets minimum 44x44px

## Conversion Killers (Anti-Patterns)

- Multiple competing CTAs above the fold
- Generic stock photos instead of product screenshots
- Headline about company ("We are the leading...") instead of user outcome
- No social proof anywhere on page
- Wall of text without visual breaks
- Popup on page load before user reads anything
- Required signup before showing product value
- Slow load time (every 1s delay = ~7% conversion drop)
- Feature list without explaining benefits
- No mobile optimization

## Page Variants

Different landing pages for different traffic sources:

| Traffic Source | Hero Focus | Primary CTA |
|---|---|---|
| Organic search | SEO keyword in headline, educational | Free Trial |
| Paid ads (Google) | Match ad headline exactly, specific | Demo / Trial |
| Paid ads (social) | Visual-first, emotional appeal | Free Trial |
| Product Hunt | Community tone, what's new | Try Now |
| Referral | Social proof heavy, trusted by peers | Get Started |
| Competitor comparison | "Better than X", comparison table | Switch Now |
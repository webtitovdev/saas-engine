---
name: competitor-analysis
description: How to identify, categorize, and analyze competitors for SaaS products. Frameworks for feature matrices, pricing comparison, positioning maps.
user-invocable: false
---

# Competitor Analysis

This skill defines how agents analyze the competitive landscape when filling
the competitor-analysis doc and informing marketing-strategy.

## Step 1: Identify Competitors (max 10)

Categories:
- Direct competitors: Same problem, same solution type, same audience
- Indirect competitors: Same problem, different solution type (spreadsheets, manual process)
- Aspirational peers: Similar space, much larger, serve as inspiration

How to find them:
1. Search "[product category] software" and "[category] tools 2025"
2. Check G2, Capterra, Product Hunt for category listings
3. Search "alternatives to [known competitor]"
4. Check Reddit and HN for "[category] recommendations"
5. Ask: "What do people use TODAY to solve this problem?"

Focus on 3-5 direct competitors (most critical), add 2-3 indirect.

## Step 2: Research Each Competitor

For each competitor, gather this data:

Basic info: name, URL, founded year, team size (LinkedIn), funding (Crunchbase), one-line positioning (from homepage headline).

Product: core features (features page), pricing model and tiers (pricing page), target audience (from their copy), tech stack (job listings, BuiltWith).

Marketing: primary acquisition channel (SEO, ads, PLG, sales), content strategy (blog frequency, topics), social presence.

Strengths: what they do well, why users choose them (from positive reviews).

Weaknesses: common complaints (G2/Capterra 1-2 star reviews), missing features users request, pricing complaints.

## Step 3: Build Feature Comparison Matrix

```
Feature              | Us (planned) | Comp A | Comp B | Comp C
---------------------|--------------|--------|--------|-------
Core feature 1       | MVP          | Yes    | Yes    | No
Core feature 2       | MVP          | Yes    | No     | Yes
Differentiator 1     | MVP          | No     | No     | Partial
Differentiator 2     | v1.1         | No     | No     | No
Table-stakes feature | MVP          | Yes    | Yes    | Yes
```

Focus on features that matter to users, not vanity feature counts.
Mark your differentiators clearly — these inform positioning.

## Step 4: Pricing Comparison

```
Competitor | Free tier | Starter     | Pro         | Enterprise | Model
-----------|-----------|-------------|-------------|------------|--------
Comp A     | Yes (3)   | $10/user/mo | $25/user/mo | Custom     | Per-seat
Comp B     | No        | $29/mo flat | $79/mo flat | $199/mo    | Flat
Comp C     | Yes (ltd) | $0.01/event | $0.005/evt  | Volume     | Usage
```

Note: always check for hidden costs (setup fees, API limits, overage charges).

## Step 5: Positioning Map

Place competitors on a 2D grid. Choose axes where YOUR product lands in an underserved quadrant.

Common axis pairs for SaaS:
- Simple vs Powerful (x) and Affordable vs Expensive (y)
- Developer-focused vs Non-technical (x) and SMB vs Enterprise (y)
- Self-serve vs Sales-led (x) and Generic vs Niche (y)

Score each competitor 1-10 on both axes. Your product should aim for a quadrant with few competitors.

## Step 6: Identify Gaps and Opportunities

After analysis, answer these five questions:

1. Underserved segments — is there a user group competitors ignore?
2. Feature gaps — what do users want that nobody provides well?
3. Pricing gaps — is there a missing tier, an overpriced segment, no free tier?
4. UX gaps — are competitors complex? Room for a simpler solution?
5. Distribution gaps — are all competitors PLG? Maybe outbound is underused.

## SWOT Summary

Conclude with a 4-cell SWOT for the user's product relative to the competition:

```
Strengths (internal)         | Weaknesses (internal)
what we do/will do better    | where we are behind or limited
-----------------------------|-----------------------------
Opportunities (external)     | Threats (external)
gaps we can exploit          | risks from competitors/market
```

## Output

Follow the document-templates skill for the competitor-analysis document structure.
All data should be attributed to sources. Flag anything unverified.
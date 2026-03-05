---
name: web-research
description: How the researcher agent conducts web research. Search strategy, source evaluation, output format, saving to research/ folder.
user-invocable: false
---

# Web Research

This skill defines how the researcher agent gathers information from the web.
Used during /research-idea and any time an agent needs external data.

## Search Strategy

### Step 1: Decompose the question

Before searching, break the research question into 3-5 specific sub-queries.

```
Research question: "Is there a market for AI-powered meal planning for busy professionals?"

Sub-queries:
1. "meal planning app market size 2025"
2. "AI meal planning competitors"
3. "busy professionals meal prep pain points"
4. "meal planning app revenue models"
5. "diet planning technology trends"
```

### Step 2: Search broad then narrow

Start with broad queries (1-3 words) to understand the landscape.
Then narrow with specific terms found in initial results.

```
Round 1 (broad):    "meal planning app market"
Round 2 (narrow):   "AI meal planning SaaS competitors pricing"
Round 3 (specific): "Mealime revenue users growth 2024"
```

### Step 3: Diversify sources

Hit different angles:
- Market data: search for market size, growth, trends
- Competitors: search for existing solutions, their pricing, reviews
- User pain: search for forums, Reddit, Twitter complaints about the problem
- Technology: search for relevant tech approaches, APIs, tools
- Business model: search for how similar products monetize

### Step 4: Cross-reference

If a fact appears in only one source, treat it as unverified.
If it appears in 3+ sources, treat it as reliable.
Flag discrepancies explicitly.

## Source Evaluation

Rate sources by reliability tier:

```
Tier 1 (most reliable):
  Company official sites, SEC filings, press releases
  Peer-reviewed research, government data
  Gartner, McKinsey, CB Insights, Statista

Tier 2 (reliable with caveats):
  TechCrunch, The Verge (tech news)
  Industry blogs from known companies
  G2, Capterra reviews (user sentiment)

Tier 3 (directional only):
  Reddit, Twitter, Hacker News (sentiment, not facts)
  Medium articles (check author credibility)

Tier 4 (avoid):
  Unattributed statistics
  Content farms, SEO-optimized listicles
  Data older than 2 years for fast-moving markets
```

## Output Format

Save research results to `research/` folder as markdown files.

File naming: `research/{type}-raw.md` (e.g., competitors-raw.md, market-raw.md, audience-raw.md, pricing-raw.md)

File structure:
```markdown
---
topic: "Research Topic Title"
researched_by: researcher
date: 2025-01-15
queries_used:
  - "query 1"
  - "query 2"
sources_count: 8
confidence: high | medium | low
---

# [Topic Title]

## Key Findings
1. [Most important finding]
2. [Second finding]
3. [Third finding]

## Detailed Notes

### [Subtopic A]
[Notes with source attribution]

### [Subtopic B]
[Notes with source attribution]

## Data Points
| Metric | Value | Source | Confidence |
|--------|-------|--------|------------|
| Market size | $X B | [source] | high/med/low |

## Gaps and Questions
- [What we could not find]
- [Conflicting data that needs resolution]
```

## Research Budget By Step

```
/research-idea:     10-15 searches, broad coverage
/build-idea:         5-8 searches, focused on validation gaps
/build-marketing:    5-8 searches, competitor marketing tactics
/build-architecture: 3-5 searches, technical comparisons
Others:              1-3 searches, targeted lookups
```

## Anti-Patterns

- Searching only one query and using the first result
- Treating a single blog post as definitive market data
- Copying text from sources verbatim
- Ignoring conflicting data points
- Searching for confirmation of beliefs instead of truth
- Using data older than 2 years for market sizing
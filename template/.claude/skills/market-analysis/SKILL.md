---
name: market-analysis
description: How to estimate market size (TAM/SAM/SOM), assess trends, timing, and regulatory landscape for SaaS products.
user-invocable: false
---

# Market Analysis

This skill defines how agents estimate market size, identify trends, and assess timing
when filling the market-research document.

## Market Sizing: TAM / SAM / SOM

### Definitions

TAM (Total Addressable Market): everyone who could use a product like yours, worldwide. Example: "All businesses that need project management."

SAM (Serviceable Addressable Market): the portion of TAM you can realistically reach with your product's scope, geography, and positioning. Example: "SMB tech companies, 10-100 employees, English-speaking markets."

SOM (Serviceable Obtainable Market): the portion of SAM you can realistically capture in 1-3 years. Example: "1-2% of SMB tech companies = 5,000 paying customers."

### Top-Down Approach (total market, narrow down)

```
1. Find total market size from reports (Gartner, Statista, Grand View Research)
2. Apply filters: geography, company size, industry vertical
3. Apply realistic capture rate (0.5-3% for startups)

Example:
  Global project management software = $7.5B (TAM)
  x SMB segment (35%) = $2.6B
  x English-speaking markets (60%) = $1.56B (SAM)
  x 1% capture year 3 = $15.6M (SOM)
```

### Bottom-Up Approach (unit economics, scale up)

```
1. Define target customer precisely
2. Count how many exist (LinkedIn, industry data)
3. Multiply by expected price point
4. Apply realistic conversion funnel

Example:
  Tech companies 10-100 employees in US/UK/CA/AU = 200,000
  x match niche (use Jira/Asana) = 80,000
  x reachable via marketing = 40,000
  x will evaluate (10%) = 4,000
  x will convert (15%) = 600 customers
  x $50/mo avg = $360K ARR year 1
```

### Rules

- Always present BOTH top-down and bottom-up estimates
- If they differ more than 10x, investigate why
- Bottom-up is more reliable for early-stage startups
- Never present TAM as "our opportunity" — SOM is what matters
- Cite sources for every number
- Clearly label estimates vs. verified data

## Market Trends

Identify 3-5 trends that affect the product's viability. For each trend:

```
Trend:      [Name of trend]
Direction:  Growing | Declining | Shifting
Evidence:   [Data or sources supporting this]
Impact:     [How this helps or hurts the product]
Timeframe:  [How fast is this moving]
```

Where to find trends:
- Google Trends for search volume over time
- Industry reports (Gartner Hype Cycle, a16z annual trends)
- VC investment patterns (what categories are getting funded)
- Job postings (what skills are companies hiring for)
- Conference agendas (what topics dominate)
- Regulatory changes (new laws create new needs)

## Market Timing: Why Now?

This is one of the most important questions for any startup.
Answer: "Why couldn't this succeed 3 years ago, and why might it be too late in 3 years?"

Positive timing signals:
- Enabling technology just matured (e.g., LLMs, edge computing)
- Regulatory change created new demand (e.g., GDPR spawned privacy tools)
- Behavior shift (e.g., remote work normalized async collaboration)
- Incumbent disruption (big player deprecated a product; users need alternatives)
- Cost reduction (hosting, API costs dropped making it viable)

Negative timing signals:
- Market already crowded with well-funded competitors
- Technology not mature enough yet
- Target users not ready to change behavior
- Economic downturn reducing willingness to pay for new tools

## Regulatory Landscape

Check if the product touches regulated areas:

```
Data/Privacy:       GDPR, CCPA, SOC 2, HIPAA
Financial:          PCI DSS (payments), PSD2 (EU banking), SOX
Industry-specific:  FINRA (finance), FDA (health), FedRAMP (gov)
AI-specific:        EU AI Act, state-level AI regulations
```

For each applicable regulation, document:
- What it requires (briefly)
- Impact on the product (feature requirements, compliance costs)
- Whether it is a barrier or a moat (compliance as competitive advantage)

## Output

Follow the document-templates skill for market-research structure:
- Market Size (TAM/SAM/SOM with both approaches)
- Market Trends (3-5 with evidence and impact)
- Regulatory Landscape (applicable regulations)
- Market Timing (why now analysis)

## Anti-Patterns

- Using TAM as "our market opportunity"
- Cherry-picking only positive trends
- Ignoring regulatory requirements until architecture phase
- Using market data older than 2 years for fast-moving sectors
- Single-source estimates without cross-referencing
- Confusing big market with good opportunity (big + crowded = harder)
---
description: Export a summary of all filled documents. Formats — brief (1 page), full (all docs), pitch (investor-ready).
argument-hint: "[--brief | --full | --pitch]"
---

# /export $ARGUMENTS

## Pre-flight Checks

1. Read `.claude/state/project-state.json`.
2. Count how many documents have status >= `"draft"`. If 0 — stop: "No documents to export. Run /research-idea first."

## Parse Format

- `--brief` (default if no argument): One-page summary.
- `--full`: All documents concatenated into one markdown file.
- `--pitch`: Investor-ready summary with key metrics.

If `$ARGUMENTS` is empty, use `--brief`.

## Create Exports Directory

If `exports/` doesn't exist, create it.

## Format: --brief

Generate `exports/brief-{YYYY-MM-DD}.md` with this structure:

```markdown
# {project_name} — Project Brief

Generated: {date}
Pipeline progress: {current_step} ({N}/{total} steps completed)

## Idea
{Extract from idea-brief.md: one-sentence pitch, problem, target user, UVP}

## Validation
{Extract from validation-verdict.md: GO/NO-GO, score, key reasons}

## Market
{Extract from market-research.md: TAM/SAM/SOM numbers, growth rate}

## Product
{Extract from prd.md: MVP features list, pricing model}
{Extract from pricing-business-rules.md: tier names + prices}

## Tech Stack
{Extract from technical-architecture.md: stack table if exists}

## Development
{If development-plan exists: X/Y tasks done, key milestones}

## Key Risks
{Extract top 3 risks from validation-verdict or market-research}
```

Read each source document. If a document is `empty`, skip that section with "(not yet defined)".

## Format: --full

Generate `exports/full-{YYYY-MM-DD}.md`:

```markdown
# {project_name} — Full Documentation Export

Generated: {date}
Documents included: {N} (of {total})

---
```

Then for each document with status >= `"draft"`, ordered by phase:
1. Read the file.
2. Append with a separator:
```markdown
## [{phase}] {document_name}
Status: {status} | Type: {type} | Last updated: {date}

{full document content without metablock}

---
```

Skip `empty` documents entirely.

## Format: --pitch

Generate `exports/pitch-{YYYY-MM-DD}.md`:

```markdown
# {project_name}

> {One-sentence pitch from idea-brief}

## The Problem
{2-3 sentences from customer-research: top pain point with frequency data}
{If document is empty or belongs to a skipped step: "(not available)" — never fail on missing documents}

## The Solution
{2-3 sentences from prd: what the product does, key differentiator}

## Market Opportunity
| Metric | Value |
|--------|-------|
| TAM | {from market-research} |
| SAM | {from market-research} |
| SOM (Year 1) | {from market-research} |
| Growth Rate | {from market-research} |

## Competition
{From competitor-analysis: positioning map or top 3 competitors with gaps}

## Business Model
{From pricing-business-rules: pricing tiers, revenue model}
{From financial-tracker if filled: unit economics}

## Go-to-Market
{From marketing-strategy: top 3 channels, 90-day plan summary}

## Technical Approach
{From technical-architecture: stack, key architectural decisions}

## Status
Pipeline: {current_step}
Documents: {approved}/{total} approved
{If dev active: Development: {done}/{total} tasks}
```

## Rules

- For any document that is `empty` or belongs to a skipped step, skip that section with "(not available)" or "(not yet defined)". Never fail on missing documents.
- This command is READ-ONLY for project state. Never modify `project-state.json`.
- Never modify source documents.
- Overwrite existing export files with the same date and format.
- Log the export action.

## Logging

```
[{timestamp}] [COMMAND] /export {format} | docs_included: {N} | output: exports/{filename}
```

## Output to User

```
[Command: /export {format}]

Exported to: exports/{filename}
Documents included: {N} of {total}
Sections: {list of sections with content vs skipped}

Open the file to review, or copy it for sharing.
```

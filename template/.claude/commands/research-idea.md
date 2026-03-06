---
description: Research competitors, market, and audience for the project idea. First step in the SaaS Engine workflow.
argument-hint: "[idea description in 2-5 sentences]"
---

# /research-idea $ARGUMENTS

## Pre-flight Checks

1. Read `.claude/state/project-state.json`.
2. Verify `current_step` is `"research-idea"`. If not — stop, tell user: "Current step is {current_step}. Run /{current_step} first."
3. If step `research-idea` status is `"approved"` — tell user: "Research already approved. Run /build-idea to continue."

## Mark Step In Progress

If `steps.research-idea.status` is `"not_started"`:
1. Set `steps.research-idea.status` = `"in_progress"`
2. Set `steps.research-idea.started_at` = ISO timestamp
3. Log: `[{timestamp}] [STATE] step research-idea: not_started → in_progress`

## Input Collection

If `$ARGUMENTS` is empty or missing:
- Ask user ONE question: "Describe your SaaS idea in 2-5 sentences. What problem does it solve and for whom?"
- Wait for response before proceeding.

Save the user's idea description to `.claude/state/project-state.json` under `user_idea` field.

## Execution — Delegate to Researcher Agent

Use the Agent tool to spawn the researcher subagent:

```
Agent(subagent_type="researcher", prompt="""
You are researching a SaaS product idea. Here is the idea:

<idea>
{user's idea text from $ARGUMENTS or their response}
</idea>

Follow your research protocol from SKILL.md files you have access to.

Your deliverables — create these files in the `research/` directory:

1. `research/competitors-raw.md` — Find 5-10 direct competitors. For each:
   - Name, URL, pricing (exact plans)
   - Key features (list)
   - Strengths and weaknesses
   - Tech stack if visible (BuiltWith, Wappalyzer)
   - Reviews/ratings from G2, Capterra, Product Hunt
   - Social media presence and community size

2. `research/market-raw.md` — Market analysis:
   - TAM/SAM/SOM estimates with sources
   - Google Trends data for relevant keywords
   - Search volume for key terms
   - Industry growth rate and trends
   - Recent funding in the space
   - Regulatory considerations

3. `research/audience-raw.md` — Target audience research:
   - Who has this problem? (segments)
   - Where do they discuss it? (forums, Reddit, communities)
   - What solutions do they currently use?
   - Common complaints about existing solutions (from reviews)
   - Willingness to pay signals
   - Key quotes from real users (with sources)

4. `research/pricing-raw.md` — Pricing research:
   - Full tier breakdown per competitor (plan names, prices, limits, features)
   - Credit card required for trial: Yes/No, trial length
   - Annual vs monthly discount
   - Pricing model: per-seat / flat / usage-based / tiered
   - Category median price analysis
   - Feature gating patterns (which features are paywalled)

Rules:
- Use web search extensively. Every claim needs a source.
- Prefer primary sources: company websites, G2, Capterra, Crunchbase.
- Format all files as markdown with clear headers.
- Each file must start with a YAML frontmatter: `---\nstatus: draft\nresearched: YYYY-MM-DD\nquery: "{idea}"\nsources_count: N\n---`
- Be thorough. This research is the foundation for all subsequent documents.
""")
```

## Post-Execution Validation

After the researcher agent completes:

1. Check that all 4 files exist in `research/`:
   - `research/competitors-raw.md` — must contain at least 5 competitor entries
   - `research/market-raw.md` — must contain TAM/SAM/SOM section
   - `research/audience-raw.md` — must contain at least 2 user segments
   - `research/pricing-raw.md` — must contain tier breakdown for at least 3 competitors

2. If any file is missing or empty:
   - Log error: `[{timestamp}] [ERROR] research-idea validation failed | missing: {files} | agent: researcher`
   - Tell user what's missing and suggest re-running `/research-idea`
   - Do NOT update state.

3. If all files pass validation:
   - Update `project-state.json`:
     - Set `steps.research-idea.status` = `"completed"`
     - Set `steps.research-idea.completed_at` = ISO timestamp
     - Set `documents.competitors-raw.status` = `"draft"`
     - Set `documents.market-raw.status` = `"draft"`
     - Set `documents.audience-raw.status` = `"draft"`
     - Set `documents.pricing-raw.status` = `"draft"`
   - Append to `actions.log`:
     ```
     [{timestamp}] [COMMAND] /research-idea started | idea: "{first 50 chars of idea}"
     [{timestamp}] [AGENT] researcher completed | files: 4 | step: research-idea
     [{timestamp}] [STATE] step research-idea: in_progress → completed
     ```

## Output to User

```
[Command: /research-idea]
[Status: ✓ Complete]

Research files created:
  ✓ research/competitors-raw.md  — {N} competitors found
  ✓ research/market-raw.md       — TAM/SAM/SOM estimated
  ✓ research/audience-raw.md     — {N} segments identified
  ✓ research/pricing-raw.md      — {N} pricing models analyzed

Key findings:
  • Top competitor: {name} ({pricing})
  • Market size: {TAM estimate}
  • Primary audience: {main segment}

Next step: Run /review to inspect research files, then /approve to unlock /build-idea.
```
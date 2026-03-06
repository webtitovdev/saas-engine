# Comprehensive Fix Plan — SaaS Engine

One-pass fix guide. Go file by file, apply all changes, never revisit.

## Canonical Decisions (read first)

Before fixing, these are the "source of truth" rulings for every conflict:

| Dimension | Authority | Decision |
|-----------|-----------|----------|
| Document ownership | `cascade-logic/SKILL.md` lines 274-315 | All agents and templates must match this table |
| Document types | `document-lifecycle/SKILL.md` lines 24-36 | Already consistent — no changes needed |
| Document dependencies | `cascade-logic/SKILL.md` lines 226-267 | Template `depends_on` already matches. Keep `feeds_into` in templates (useful), add to spec |
| Metablock format | `document-lifecycle/SKILL.md` | Relax spec: `id`, `created_at`, `last_updated`, `version` are "filled on first write, not in empty stubs". Add `feeds_into` as optional field |
| Phase field format | Templates use `"1-idea"` strings | Change spec from `integer` to `string` — the descriptive format is better |
| Question budgets | `question-strategy/SKILL.md` | All agents must match these numbers |
| Headline word limits | `landing-page-patterns/SKILL.md` | 8 words max — agents must match |
| Research file naming | Agent convention (fixed names) | `{type}-raw.md` without dates — matches state tracking. Fix the skill |
| Document count | 39 in `docs/` + 4 special (3 research + development-plan) = 43 tracked | Be explicit everywhere: "39 document templates + 4 special files = 43 tracked" |
| Phase 9 content-writer | Does not exist | Remove all "phase 9" references. Content-writer works in phases 3 and 4 during `/build-product` and `/build-marketing` |
| Feature task ID prefix | Standardize to `FT-` | Both `/add-feature` and `/feature` use `FT-` |
| Feature status | Standardize to `"planned"` | Both commands use `"planned"` |
| Solo mode idea-brief | `/quick-start` creates it with status `"approved"` | It exists and should be read, not skipped |

---

## FILE-BY-FILE FIXES

---

### 1. `template/.claude/state/project-state.json`

**Fix 1.1** — Add missing `mode` field (line 3):
```json
{
  "project_name": "{{PROJECT_NAME}}",
  "created_at": "{{CREATED_AT}}",
  "mode": "full",
  "current_step": "research-idea",
  ...
}
```

**Fix 1.2** — Add missing `user_idea` field (after mode):
```json
  "user_idea": null,
```

**Fix 1.3** — Reorder `frontend-architecture` to be with other Phase 6 docs (move line 43 to after line 34, right after `technical-architecture`):
```
Current order: technical-architecture, data-model, api-reference, dev-conventions, deploy-guide, services-vendors-registry, database-migrations-log, security-privacy-doc, infrastructure-plan, frontend-architecture
Fixed order:   technical-architecture, frontend-architecture, data-model, api-reference, dev-conventions, deploy-guide, services-vendors-registry, database-migrations-log, security-privacy-doc, infrastructure-plan
```

**Fix 1.4** — Add `pricing-raw` to documents section (researcher agent creates this but it's not tracked):
```json
"pricing-raw": { "status": "empty", "type": "snapshot", "path": "research/pricing-raw.md", "last_updated": null }
```
(Add after `audience-raw` entry)

---

### 2. `template/.claude/skills/document-lifecycle/SKILL.md`

**Fix 2.1** — Change `phase` type from `integer` to `string` (line 66):
```
Before: phase        | integer  | yes      | Phase number (1-9)
After:  phase        | string   | yes      | Phase number and name (e.g., "1-idea", "3-product")
```

**Fix 2.2** — Mark `id`, `created_at`, `last_updated`, `version` as filled-on-write (lines 65, 71-73):
Change the Required column:
```
id           | string   | on-write | Phase.order format (e.g., "3.1" = phase 3, 1st doc). Set when agent first fills the document.
created_at   | datetime | on-write | ISO 8601 timestamp. Set when agent first fills the document.
last_updated | datetime | on-write | ISO 8601 timestamp. Set on every modification.
version      | string   | on-write | Semantic version (major.minor). Set to "1.0" on first fill.
```

**Fix 2.3** — Add `feeds_into` as optional field (after `depends_on`, line 70):
```
feeds_into   | string[] | no       | List of downstream document IDs that read this doc. Informational — derived from depends_on graph.
```

---

### 3. `template/.claude/skills/cascade-logic/SKILL.md`

**Fix 3.1** — Fix abbreviated name `services-vendors-reg.` → `services-vendors-registry` (lines 252, 300):
```
Line 252: services-vendors-registry  | technical-architecture
Line 300: services-vendors-registry  | devops
```

**Fix 3.2** — Fix document count "39" to be precise (line 9):
```
Before: The project's 39 documents form a Directed Acyclic Graph (DAG).
After:  The project's 39 document templates (plus 4 special files: 3 research files and development-plan) form a Directed Acyclic Graph (DAG). Total tracked in state: 43.
```

**Fix 3.3** — Fix Solo Mode section (lines 321-324):
```
Before:
- Phase 1: `competitor-analysis` (stub only — idea-brief exists as minimal)

After:
- Phase 1: `competitor-analysis`, `ip-registry` (do not exist in solo mode)
- Note: `idea-brief` DOES exist in solo mode — created by `/quick-start` with status "approved". Always read it for context.
```

**Fix 3.4** — Add `pricing-raw` to research files mention (if research files are referenced anywhere):
After line 267, add a note:
```
Note: Research files (competitors-raw, market-raw, audience-raw, pricing-raw) and development-plan
are tracked in project-state.json but are not part of the 39-document DAG above.
They have no depends_on/feeds_into relationships — they are raw input files.
```

---

### 4. `template/.claude/skills/project-context/SKILL.md`

**Fix 4.1** — Fix dev phase agent name abbreviations (lines 158-163):
```
Before:
  1   | Setup & Infra       | S-xxx, DP-xxx      | devops, backend-dev
  2   | Database            | D-xxx              | backend-dev
  4   | Frontend            | F-xxx, FF-xxx      | frontend-dev
  5   | Content & Polish    | C-xxx              | content-writer, fe-dev

After:
  1   | Setup & Infra       | S-xxx, DP-xxx      | devops, backend-developer
  2   | Database            | D-xxx              | backend-developer
  4   | Frontend            | F-xxx, FF-xxx      | frontend-developer
  5   | Content & Polish    | C-xxx              | content-writer, frontend-developer
```

**Fix 4.2** — Fix document count references. Anywhere "39 documents" appears, clarify:
```
39 document templates in docs/ (plus 3 research files + development-plan = 43 tracked total)
```

---

### 5. `template/.claude/skills/web-research/SKILL.md`

**Fix 5.1** — Fix file naming convention (line 84):
```
Before: File naming: research/{topic}-{date}.md
After:  File naming: research/{type}-raw.md (e.g., competitors-raw.md, market-raw.md, audience-raw.md, pricing-raw.md)
```

**Fix 5.2** — Remove or update the metablock example (lines 87-97) to match the actual research file format without date in filename.

---

### 6. `template/.claude/skills/landing-page-patterns/SKILL.md`

No code changes needed — this IS the authority. But note:
- Line 24: FAQ "5-7 common objections" — this is canon.
- Line 37: Headline "max 8 words (44 characters)" — this is canon.

---

### 7. `template/.claude/skills/document-templates/SKILL.md`

**Fix 7.1** — Fix FAQ count for landing-page-copy section (around line 116):
```
Before: 5-8 common questions
After:  5-7 common questions (per landing-page-patterns skill)
```

**Fix 7.2** — Add missing sections that actual templates have:
- `technical-architecture`: add "Project Structure" section to the skill definition (around line 153)
- `metrics-dashboard`: add "Health Indicators" section (around line 224)
- `roadmap`: add "Deprioritized / Icebox" section (around line 254)
- `known-issues`: add "Severity Levels" reference subsection (around line 242)
- `changelog`: update description to mention Keep a Changelog format (around line 250)

**Fix 7.3** — Fix document count if mentioned:
```
39 document templates + 4 special tracked files = 43 total in state
```

---

### 8. `template/.claude/skills/question-strategy/SKILL.md`

No changes needed — this IS the authority for question budgets:
- `/build-idea`: max **5**
- `/build-product`: max **8**
- `/build-marketing`: max **5**
- `/build-design`: max **5**
- `/build-architecture`: max **5**
- `/plan-development`: max **3**

---

### 9. `template/.claude/agents/tech-architect.md`

**Fix 9.1** — Fix ownership claim (line 886-888):
```
Before:
→ You OWN all 10 Phase-6 documents: technical-architecture, frontend-architecture, data-model, api-reference, dev-conventions, deploy-guide, services-vendors-registry, security-privacy-doc, database-migrations-log, infrastructure-plan

After:
→ You OWN 2 Phase-6 documents: technical-architecture, dev-conventions
→ You also own: integrations-doc (phase 9)
→ Other Phase-6 documents are owned by their specialist agents:
  - frontend-architecture → frontend-developer
  - data-model, api-reference, database-migrations-log → backend-developer
  - deploy-guide, services-vendors-registry, security-privacy-doc, infrastructure-plan → devops
→ During /build-architecture, you write technical-architecture and dev-conventions FIRST (Step A). Then other agents fill their docs using yours as input.
```

**Fix 9.2** — Add missing skills (lines 17-21):
```
Before: project-context, frontend-architecture, infrastructure-patterns, document-templates, question-strategy
After:  project-context, frontend-architecture, infrastructure-patterns, database-design, api-design, security-checklist, document-templates, question-strategy
```

**Fix 9.3** — Fix question count to match skill (line 34):
```
Verify it says: max 5 questions
(question-strategy says 5 for /build-architecture — check and align)
```

**Fix 9.4** — The agent describes producing 6 documents (6.1-6.6) but only owns 2. Clarify that during /build-architecture the agent produces the INITIAL technical-architecture and dev-conventions, then coordinates with other agents. Remove any language suggesting this agent fills data-model, api-reference, etc. directly. The /build-architecture command handles the multi-agent orchestration.

---

### 10. `template/.claude/agents/product-architect.md`

**Fix 10.1** — Fix ownership claim (line 579):
```
Before:
→ You OWN all docs in phase-1, phase-2, phase-3 directories

After:
→ You OWN these documents:
  Phase 1: idea-brief, competitor-analysis, ip-registry
  Phase 2: market-research, customer-research, validation-verdict
  Phase 3: prd, user-flows, pages-screens-map, pricing-business-rules
  Phase 7: financial-tracker, user-feedback-tracker
  Phase 9: roadmap, new-feature-prd
→ content-copy-doc (phase 3) is owned by content-writer, not you
```

**Fix 10.2** — Remove "phase 9" content-writer reference (line 581):
```
Before:
→ Content-writer (phase 9) produces the FINAL version of all copy

After:
→ Content-writer produces content-copy-doc during /build-product (phase 3, Step B)
→ Content-writer produces landing-page-copy, content-plan, ad-creatives-brief during /build-marketing (phase 4, Step B)
→ Your copy in PRD and user flows serves as input — content-writer refines it into final user-facing copy
```

**Fix 10.3** — Fix question count for /build-idea (line 68):
```
Before: 5-8 questions
After:  max 5 questions (per question-strategy skill)
```

---

### 11. `template/.claude/agents/marketer.md`

**Fix 11.1** — Fix ownership claim (line 393):
```
Before:
→ You OWN: marketing strategy, channel plan, ad creatives brief, content plan

After:
→ You OWN: marketing-strategy (phase 4), growth-playbook (phase 7), metrics-dashboard (phase 7), experiments-log (phase 7)
→ content-plan, ad-creatives-brief, and landing-page-copy are owned by content-writer
→ During /build-marketing, you write marketing-strategy FIRST (Step A). Content-writer then uses it to write landing-page-copy, content-plan, and ad-creatives-brief (Step B).
```

**Fix 11.2** — Remove all "phase 9" content-writer references (lines 389, 395, 398, 401-402):
```
Before:
→ content-writer (phase 9): uses marketing strategy as foundation for final copy
→ Content-writer agent produces the FINAL landing page copy in phase 9
→ Content-writer expands to 8+ questions with broader coverage in phase 9
→ Content-writer produces the DEFINITIVE voice & tone guide in phase 9

After:
→ Content-writer uses marketing-strategy as foundation for landing-page-copy, content-plan, and ad-creatives-brief (during /build-marketing, Step B)
→ If both your draft and content-writer's version exist, content-writer's version takes precedence for implementation
→ Content-writer expands FAQ to 5-7 questions with broader coverage
→ Content-writer produces the definitive voice & tone guide in content-copy-doc (phase 3)
```

**Fix 11.3** — Fix headline word limit (line 139):
```
Before: H1: max 10 words
After:  H1: max 8 words (per landing-page-patterns skill)
```

**Fix 11.4** — Fix FAQ count reference (line 397):
```
Before: You produce 5-7 FAQ questions
After:  You produce 5-7 FAQ questions (matching landing-page-patterns skill)
```

---

### 12. `template/.claude/agents/content-writer.md`

**Fix 12.1** — Fix headline word limit (lines 160, 691-692):
```
Before: Max 10 words for headline
After:  Max 8 words for headline (per landing-page-patterns skill)

Before: Headlines max 10 words.
After:  Headlines max 8 words.
```

**Fix 12.2** — Fix FAQ count (line 765):
```
Before: FAQ: minimum 8 questions (you expand marketer's 5-7 marketing-focused FAQ)
After:  FAQ: 5-7 questions (matching landing-page-patterns skill)
```

**Fix 12.3** — Add missing skills (lines 17-21):
```
Before: project-context, landing-page-patterns, saas-marketing-channels, pricing-patterns, document-templates
After:  project-context, landing-page-patterns, saas-marketing-channels, pricing-patterns, document-templates, document-lifecycle, cascade-logic
```

**Fix 12.4** — Fix ownership claim (line 760):
```
Before:
→ You OWN the FINAL version of ALL user-facing copy

After:
→ You OWN: content-copy-doc (phase 3), landing-page-copy (phase 4), content-plan (phase 4), ad-creatives-brief (phase 4), user-facing-docs-faq (phase 8)
```

**Fix 12.5** — Remove/update "phase 9" framing (line 761-762):
```
Before:
→ Marketer's landing page copy (phase 4) is a DRAFT — you produce the final version
→ Product-architect's Content & Copy Doc (3.4) is an INITIAL DRAFT — you refine it

After:
→ During /build-product (Step B), you write content-copy-doc from scratch using PRD and pages-map as input
→ During /build-marketing (Step B), you write landing-page-copy, content-plan, and ad-creatives-brief using marketer's marketing-strategy as input
```

---

### 13. `template/.claude/agents/designer.md`

**Fix 13.1** — Remove "phase 9" reference (line 561):
```
Before: → content-writer (phase 9): references screen specs for copy placement
After:  → content-writer: references screen specs from ui-ux-specs for copy placement in content-copy-doc
```

**Fix 13.2** — Add missing skill (lines 17-20):
```
Before: project-context, design-system-patterns, document-templates, question-strategy
After:  project-context, design-system-patterns, user-flow-patterns, document-templates, question-strategy
```

---

### 14. `template/.claude/agents/frontend-developer.md`

**Fix 14.1** — Remove "phase 9" reference (line 1138):
```
Before: → Populated with final copy (content-writer, phase 9)
After:  → Populated with final copy from content-copy-doc (content-writer, phase 3)
```

---

### 15. `template/.claude/agents/maintainer.md`

No ownership conflicts. Cascade-logic assigns `known-issues` and `changelog` to maintainer, which matches.

However, the maintainer agent at line 824 says:
```
→ You OWN: ongoing maintenance routines, incident response, tech debt tracking
```
This is vague. Add explicit document ownership:
```
→ You OWN documents: known-issues (phase 8), changelog (phase 8)
→ You also own: ongoing maintenance routines, incident response, tech debt tracking
```

---

### 16. `template/.claude/agents/researcher.md`

**Fix 16.1** — Line 402 ownership is fine ("all files in research/ directory").

**Fix 16.2** — Note: the agent produces `research/pricing-raw.md` (line 283) which is now tracked in state (see Fix 1.4). No code change needed in the agent.

---

### 17. 5 Document Templates — Fix `created_by` to match cascade-logic

**Fix 17.1** — `template/docs/phase-6-architecture/database-migrations-log.md` (line 6):
```
Before: created_by: devops
After:  created_by: backend-developer
```

**Fix 17.2** — `template/docs/phase-8-support/known-issues.md` (line 6):
```
Before: created_by: backend-developer
After:  created_by: maintainer
```

**Fix 17.3** — `template/docs/phase-8-support/changelog.md` (line 6):
```
Before: created_by: backend-developer
After:  created_by: maintainer
```

**Fix 17.4** — `template/docs/phase-8-support/user-facing-docs-faq.md` (line 6):
```
Before: created_by: product-architect
After:  created_by: content-writer
```

**Fix 17.5** — `template/docs/phase-7-growth/metrics-dashboard.md` (line 6):
```
Before: created_by: product-architect
After:  created_by: marketer
```

---

### 18. All 39 Document Templates — Fix `phase` field format

No change needed. Decision: keep the string format ("1-idea", "3-product", etc.) as-is. The spec (document-lifecycle) is being updated to accept strings (Fix 2.1).

---

### 19. `template/.claude/commands/pivot.md`

**Fix 19.1** — CRITICAL: Handle solo mode to prevent deadlock. After line 24 (prerequisites), add:
```markdown
### Solo Mode Guard

If `mode` is `"solo"`:
1. Warn user: "Project is in solo mode. /pivot will switch to full pipeline mode. Research files don't exist — you'll need to run /research-idea after the pivot."
2. Set `mode` to `"full"` in project-state.json
3. Set `steps.research-idea.status` to `"not_started"` (was "skipped")
4. Set `steps.build-idea.status` to `"not_started"` (was "skipped")
5. Set `steps.build-marketing.status` to `"not_started"` (was "skipped")
6. Set `current_step` to `"research-idea"` (not "build-idea")
7. Continue with archive and reset logic as normal
```

**Fix 19.2** — For full mode, add stale research warning (after line 56):
```markdown
**Warning to user**: "Research data in research/ may not match the new idea direction. Consider running /reset research-idea to redo research, or use the existing research if it's still relevant."
```

---

### 20. `template/.claude/commands/build-design.md`

**Fix 20.1** — Fix solo mode context loading (lines 22-24):
```
Before:
Solo mode: reads prd.md, user-flows.md, pages-screens-map.md, content-copy-doc.md.
Skip idea-brief.md (minimal stub) and landing-page-copy.md (does not exist).

After:
Solo mode: reads idea-brief.md (exists — created by /quick-start), prd.md, user-flows.md, pages-screens-map.md, content-copy-doc.md.
Skip landing-page-copy.md (does not exist in solo mode).
```

---

### 21. `template/.claude/commands/add-feature.md`

**Fix 21.1** — Change task ID prefix (line 94-95):
```
Before: NF-{N}-001, NF-{N}-002
After:  FT-{N}-001, FT-{N}-002
```

**Fix 21.2** — Change feature status (line 67):
```
Before: status: proposed
After:  status: planned
```

**Fix 21.3** — Add guard for development-plan.md existence (around line 114):
```markdown
Before appending tasks to development-plan.md:
1. Check if `.claude/state/development-plan.md` exists
2. If NOT exists: save tasks to the feature entry in new-feature-prd.md only. Tell user: "Development plan not yet created. Tasks will be added when you run /plan-development or /dev."
3. If exists: append tasks as currently specified.
```

---

### 22. `template/.claude/commands/feature.md`

No prefix change needed (already uses FT-).

**Fix 22.1** — Change feature status if inconsistent (line 52):
```
Verify it says: status: planned (should already be correct)
```

---

### 23. `template/.claude/commands/export.md`

**Fix 23.1** — Add solo mode fallback for --pitch format (around line 97):
```markdown
For each document referenced in the pitch template:
- If document status is "empty" or belongs to a skipped step → skip that section with "(not available — solo mode)" or "(not yet defined)"
- Never fail on missing documents
```

---

### 24. `template/.claude/commands/quick-start.md`

**Fix 24.1** — Remove redundant `current_step` setting (line 72 duplicates line 26). Remove line 72 or keep only one.

**Fix 24.2** — The command doesn't create `ip-registry` or `competitor-analysis` stubs, which is correct (they're skipped). But add a note for clarity:
```markdown
Note: Phase 1-2 documents other than idea-brief (competitor-analysis, ip-registry, market-research, customer-research, validation-verdict) are NOT created in solo mode. Their status remains "empty" in project-state.json but their parent steps are "skipped", so dependency checks skip them.
```

---

### 25. `template/.claude/commands/log.md`

**Fix 25.1** — Add file existence check (after line 25):
```markdown
Before writing to the target document:
1. Check if the file exists at the path from project-state.json
2. If NOT exists: create the file with minimal metablock (document name, phase, type: log, status: draft, created_by from cascade-logic ownership table)
3. Then append the log entry
```

---

### 26. `template/.claude/commands/plan-development.md`

**Fix 26.1** — Fix agent name references in phase table (lines 47-52), if abbreviated names are used:
```
Use full names: backend-developer, frontend-developer (not backend-dev, frontend-dev)
```

---

### 27. `template/.claude/commands/status.md`

No issues found in the command spec itself.

---

### 28. `template/status.js`

**Fix 28.1** — Fix `findNext()` to check prerequisites (around line 161-170):
```javascript
// Before: suggests step regardless of whether previous is approved
// After: check if previous step is approved/skipped before suggesting

function findNext(state) {
  for (const step of STEPS) {
    const status = getStatus(state, step);
    const prevStep = STEPS[STEPS.indexOf(step) - 1] || null;
    const prevStatus = prevStep ? getStatus(state, prevStep) : 'approved';

    if (status === 'not_started' && (prevStatus === 'approved' || prevStatus === 'skipped')) {
      if (step === 'research-idea') return 'claude → /research-idea "Your idea"';
      return `claude → /${step}`;
    }
    if (status === 'completed') return `claude → /review ${step} then /approve`;
    if (status === 'in_progress') return `claude → /${step} (in progress)`;
  }
  return 'All steps completed. Use /log, /maintain, /add-feature, /feature.';
}
```

**Fix 28.2** — Add `needs_update` document warning (after document count display):
```javascript
const needsUpdate = Object.values(state.documents).filter(d => d.status === 'needs_update');
if (needsUpdate.length > 0) {
  console.log(`  ⚠  ${needsUpdate.length} document(s) need updating (upstream changed)`);
}
```

**Fix 28.3** — Show mode in header (around line 29):
```javascript
const mode = state.mode || 'full';
if (mode === 'solo') console.log('  (solo mode)');
```

**Fix 28.4** — Improve "all steps completed" message (line 169):
```
Before: 'all steps completed'
After:  'All steps completed. Use /log, /maintain, /add-feature, /feature.'
```

---

### 29. `template/.claude/hooks.json`

**Fix 29.1** — Fix prettier hook `$FILE_PATH` issue. Either:

**Option A (recommended)**: Remove the prettier hook entirely. It's unreliable without a local prettier dependency and the `$FILE_PATH` variable isn't guaranteed:
```json
{
  "hooks": {
    "PostToolUse": [
      {
        "matcher": "Write|Edit",
        "command": "node -e \"const fs=require('fs');const p='.claude/state/logs/actions.log';const d=new Date().toISOString();fs.mkdirSync(require('path').dirname(p),{recursive:true});fs.appendFileSync(p,d+' [HOOK] file_modified\\n')\" || true"
      }
    ]
  }
}
```

**Option B**: If keeping prettier, fix the command to not rely on `$FILE_PATH` and add `|| true` to the logging hook too:
```json
{
  "hooks": {
    "PostToolUse": [
      {
        "matcher": "Write|Edit",
        "command": "node -e \"const fs=require('fs');const p='.claude/state/logs/actions.log';const d=new Date().toISOString();fs.mkdirSync(require('path').dirname(p),{recursive:true});fs.appendFileSync(p,d+' [HOOK] file_modified\\n')\" || true"
      }
    ]
  }
}
```

(Remove the second hook with prettier until the project has a package.json with prettier as devDependency.)

---

### 30. `template/.gitignore`

No critical changes needed. Optional: add a comment about `exports/` being generated:
```gitignore
# Generated exports (optional — commit if you want to share)
# exports/
```

---

### 31. `template/CLAUDE.md`

**Fix 31.1** — Fix document count (line 90):
```
Before: docs/              39 document templates organized by phase (1-9)
After:  docs/              39 document templates organized by phase (1-9), plus 4 special tracked files
```

**Fix 31.2** — Fix skills count if wrong (line 83). Currently says 19 — verify count matches actual directories.

---

### 32. `Readme.md`

**Fix 32.1** — Ensure document count language is consistent:
```
"39 document templates" is fine where it refers to docs/ directory.
Add a note near status output: "Status tracks 43 items: 39 document templates + 3 research files + development plan."
```

**Fix 32.2** — Rename file to `README.md` to match package.json:
```
Before: Readme.md
After:  README.md
```
(Or change package.json line 11 from `"README.md"` to `"Readme.md"` — but `README.md` is the npm/GitHub convention.)

---

### 33. `package.json`

**Fix 33.1** — Fix readme casing (line 11). Either rename the file (Fix 32.2) or:
```json
Before: "README.md"
After:  "Readme.md"
```
Recommendation: rename the file to `README.md` instead.

---

### 34. `bin/create.js`

**Fix 34.1** — Add `research/archive/` directory creation. In the scaffold section, after creating `research/.gitkeep`:
```javascript
// Create research/archive/ directory
const archiveDir = path.join(targetDir, 'research', 'archive');
fs.mkdirSync(archiveDir, { recursive: true });
fs.writeFileSync(path.join(archiveDir, '.gitkeep'), '');
```

**Fix 34.2** — Fix output message about src/ (line 86):
```
Before: src/               source code (created during /dev)
After:  src/               source code (populated during /dev)
```

**Fix 34.3** — Fix chmod for cross-platform (lines 59-63). Add platform check:
```javascript
if (process.platform !== 'win32') {
  fs.chmodSync(statusPath, '755');
}
```

---

### 35. `template/.claude/mcp.json`

Empty `mcpServers` is fine as a placeholder. No change needed.

---

## CROSS-REFERENCE VERIFICATION CHECKLIST

After all fixes, verify these relationships are consistent:

### Ownership (cascade-logic ↔ templates ↔ agents)

| Document | cascade-logic owner | Template created_by | Agent claims it? |
|----------|-------------------|-------------------|-----------------|
| idea-brief | product-architect | product-architect | product-architect ✓ |
| competitor-analysis | product-architect | product-architect | product-architect ✓ |
| ip-registry | product-architect | product-architect | product-architect ✓ |
| market-research | product-architect | product-architect | product-architect ✓ |
| customer-research | product-architect | product-architect | product-architect ✓ |
| validation-verdict | product-architect | product-architect | product-architect ✓ |
| prd | product-architect | product-architect | product-architect ✓ |
| user-flows | product-architect | product-architect | product-architect ✓ |
| pages-screens-map | product-architect | product-architect | product-architect ✓ |
| content-copy-doc | **content-writer** | **content-writer** | content-writer ✓ |
| pricing-business-rules | product-architect | product-architect | product-architect ✓ |
| marketing-strategy | marketer | marketer | marketer ✓ |
| landing-page-copy | **content-writer** | **content-writer** | content-writer ✓ |
| content-plan | **content-writer** | **content-writer** | content-writer ✓ |
| ad-creatives-brief | **content-writer** | **content-writer** | content-writer ✓ |
| design-system | designer | designer | designer ✓ |
| ui-ux-specs | designer | designer | designer ✓ |
| design-decisions-log | designer | designer | designer ✓ |
| technical-architecture | tech-architect | tech-architect | tech-architect ✓ |
| frontend-architecture | **frontend-developer** | **frontend-developer** | frontend-developer ✓ |
| data-model | **backend-developer** | **backend-developer** | backend-developer ✓ |
| api-reference | **backend-developer** | **backend-developer** | backend-developer ✓ |
| dev-conventions | tech-architect | tech-architect | tech-architect ✓ |
| deploy-guide | **devops** | **devops** | devops ✓ |
| services-vendors-registry | **devops** | **devops** | devops ✓ |
| database-migrations-log | **backend-developer** | **backend-developer** ← FIX | backend-developer ✓ |
| security-privacy-doc | **devops** | **devops** | devops ✓ |
| infrastructure-plan | **devops** | **devops** | devops ✓ |
| growth-playbook | marketer | marketer | marketer ✓ |
| metrics-dashboard | **marketer** | **marketer** ← FIX | marketer ✓ |
| experiments-log | marketer | marketer | marketer ✓ |
| financial-tracker | product-architect | product-architect | product-architect ✓ |
| user-feedback-tracker | product-architect | product-architect | product-architect ✓ |
| known-issues | **maintainer** | **maintainer** ← FIX | maintainer ✓ |
| changelog | **maintainer** | **maintainer** ← FIX | maintainer ✓ |
| user-facing-docs-faq | **content-writer** | **content-writer** ← FIX | content-writer ✓ |
| roadmap | product-architect | product-architect | product-architect ✓ |
| new-feature-prd | product-architect | product-architect | product-architect ✓ |
| integrations-doc | tech-architect | tech-architect | tech-architect ✓ |

### Numeric Limits

| Dimension | Authority value | Must match in |
|-----------|----------------|---------------|
| Headline max words | **8** (landing-page-patterns:37) | content-writer.md, marketer.md |
| FAQ count | **5-7** (landing-page-patterns:24) | document-templates, content-writer.md, marketer.md |
| /build-idea questions | **max 5** (question-strategy:105) | product-architect.md |
| /build-product questions | **max 8** (question-strategy:106) | product-architect.md |
| /build-marketing questions | **max 5** (question-strategy:107) | marketer.md |
| /build-design questions | **max 5** (question-strategy:108) | designer.md |
| /build-architecture questions | **max 5** (question-strategy:109) | tech-architect.md |

### Agent Skills

| Agent | Required skills (post-fix) |
|-------|--------------------------|
| researcher | project-context, web-research, competitor-analysis, market-analysis |
| product-architect | project-context, question-strategy, cascade-logic, document-lifecycle, document-templates, user-flow-patterns, pricing-patterns |
| content-writer | project-context, landing-page-patterns, saas-marketing-channels, pricing-patterns, document-templates, **document-lifecycle**, **cascade-logic** |
| marketer | project-context, saas-marketing-channels, landing-page-patterns, competitor-analysis, document-templates, question-strategy |
| designer | project-context, design-system-patterns, **user-flow-patterns**, document-templates, question-strategy |
| tech-architect | project-context, frontend-architecture, infrastructure-patterns, **database-design**, **api-design**, **security-checklist**, document-templates, question-strategy |
| backend-developer | project-context, database-design, api-design, security-checklist, testing-patterns |
| frontend-developer | project-context, frontend-architecture, design-system-patterns, testing-patterns |
| devops | project-context, infrastructure-patterns, security-checklist, testing-patterns |
| maintainer | project-context, security-checklist, infrastructure-patterns, testing-patterns |

### Solo Mode Flow (post-fix)

```
/quick-start "description"
  → mode: "solo"
  → research-idea: skipped, build-idea: skipped, build-marketing: skipped
  → idea-brief: created (approved), 5 phase-3 docs: created (draft)
  → build-product: completed
  → current_step: build-product (user runs /review then /approve)

/approve
  → current_step: build-design (skips build-marketing which is "skipped")

/build-design
  → reads: idea-brief (EXISTS), prd, user-flows, pages-screens-map, content-copy-doc
  → skips: landing-page-copy (doesn't exist in solo mode)

... normal flow continues ...

/pivot (if in solo mode)
  → FIRST: switches to full mode, resets all skipped steps to not_started
  → Sets current_step to research-idea (not build-idea!)
  → User must run /research-idea first
```

---

## SUMMARY: Total Changes by File

| File | # Changes |
|------|-----------|
| `project-state.json` | 4 |
| `document-lifecycle/SKILL.md` | 3 |
| `cascade-logic/SKILL.md` | 4 |
| `project-context/SKILL.md` | 2 |
| `web-research/SKILL.md` | 2 |
| `document-templates/SKILL.md` | 3 |
| `tech-architect.md` (agent) | 4 |
| `product-architect.md` (agent) | 3 |
| `marketer.md` (agent) | 4 |
| `content-writer.md` (agent) | 5 |
| `designer.md` (agent) | 2 |
| `frontend-developer.md` (agent) | 1 |
| `maintainer.md` (agent) | 1 |
| 5 document templates (created_by) | 5 |
| `pivot.md` (command) | 2 |
| `build-design.md` (command) | 1 |
| `add-feature.md` (command) | 3 |
| `export.md` (command) | 1 |
| `quick-start.md` (command) | 2 |
| `log.md` (command) | 1 |
| `plan-development.md` (command) | 1 |
| `status.js` | 4 |
| `hooks.json` | 1 |
| `CLAUDE.md` | 2 |
| `Readme.md` → `README.md` | 2 |
| `package.json` | 1 |
| `bin/create.js` | 3 |
| **Total** | **~66 changes across ~27 files** |

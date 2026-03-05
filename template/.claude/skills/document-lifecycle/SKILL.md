---
name: document-lifecycle
description: Document types, metablock format, status transitions, versioning rules. How agents read and write project documents.
user-invocable: false
---

# Document Lifecycle

Every document in `docs/` follows a strict lifecycle. This skill defines the types, format, transitions, and rules.

## Document Types

```
Type      │ Description                                    │ Can be updated after approval?
──────────┼────────────────────────────────────────────────┼──────────────────────────────
frozen    │ Filled once, captures a decision point         │ No (requires explicit override + cascade)
snapshot  │ Filled once, updated when upstream changes     │ Yes (via cascade or /update)
log       │ Append-only, never overwritten                 │ Yes (append only, never edit existing entries)
tracker   │ Living document, updated throughout lifecycle  │ Yes (cells/rows updated as data changes)
```

### Which documents are which type:

```
frozen:   idea-brief, validation-verdict, dev-conventions
snapshot: competitor-analysis, market-research, customer-research,
          prd, user-flows, pages-screens-map, content-copy-doc, pricing-business-rules,
          marketing-strategy, landing-page-copy, content-plan, ad-creatives-brief,
          design-system, ui-ux-specs, technical-architecture, frontend-architecture,
          data-model, api-reference, deploy-guide, security-privacy-doc,
          services-vendors-registry, infrastructure-plan, growth-playbook,
          user-facing-docs-faq, roadmap, new-feature-prd, integrations-doc
log:      changelog, experiments-log, database-migrations-log, ip-registry,
          known-issues, design-decisions-log
tracker:  metrics-dashboard, financial-tracker, user-feedback-tracker
```

## Metablock Format

Every document starts with YAML frontmatter. This is the single source of metadata.

```yaml
---
document: "Product Requirements Document"
id: "3.1"
phase: 3
type: snapshot
status: draft
depends_on:
  - idea-brief
  - validation-verdict
created_by: product-architect
created_at: 2025-01-20T14:00:00Z
last_updated: 2025-01-20T16:30:00Z
version: 1.0
---
```

### Field definitions:

```
Field        │ Type     │ Required │ Description
─────────────┼──────────┼──────────┼─────────────────────────────────────
document     │ string   │ yes      │ Human-readable document name
id           │ string   │ on-write │ Phase.order format (e.g., "3.1"). Set when agent first fills the document.
phase        │ string   │ yes      │ Phase number and name (e.g., "1-idea", "3-product")
type         │ enum     │ yes      │ frozen | snapshot | log | tracker
status       │ enum     │ yes      │ empty | draft | reviewed | approved | needs_update
depends_on   │ string[] │ yes      │ List of upstream document IDs (filenames without .md)
feeds_into   │ string[] │ no       │ List of downstream document IDs. Informational — derived from depends_on graph.
created_by   │ string   │ yes      │ Agent name that created this doc
created_at   │ datetime │ on-write │ ISO 8601 timestamp. Set when agent first fills the document.
last_updated │ datetime │ on-write │ ISO 8601 timestamp. Set on every modification.
version      │ string   │ on-write │ Semantic version (major.minor). Set to "1.0" on first fill.
```

### Status transitions:

```
                    ┌───────────────────────────────────┐
                    │                                   ▼
empty ──→ draft ──→ reviewed ──→ approved ──→ needs_update ──→ draft
            ▲                                                    │
            └────────────────────────────────────────────────────┘
```

- `empty → draft`: Agent fills the document for the first time
- `draft → reviewed`: User runs /review and approves the document
- `reviewed → approved`: User runs /approve
- `approved → needs_update`: Upstream dependency changed (cascade)
- `needs_update → draft`: Agent re-reads upstream and patches the doc

### Versioning rules:

```
Initial fill:        version 1.0
Minor update:        version 1.1, 1.2, etc. (content tweaks, cascade patches)
Major revision:      version 2.0 (significant restructure or pivot)
```

Increment minor version on every update. Increment major version only if:
- Business model changed
- Target audience changed
- Tech stack fundamentally changed
- User explicitly requests "start this doc from scratch"

## How to Fill a Document

1. **Read the template** from the stub (the existing empty doc with TODO markers)
2. **Read upstream dependencies** listed in `depends_on`
3. **Fill each section** following the template structure
4. **Set metablock**: status → "draft", last_updated → now, version → appropriate
5. **Write the file** to its path in `docs/phase-{N}-{name}/`
6. **Update project-state.json**: set document status to "draft"
7. **Log**: `[TIMESTAMP] [DOC] filled {doc_name} v{version} | agent: {name} | step: {step}`

## How to Update a Document

1. **Read the current document** (the one with status "needs_update" or "draft")
2. **Read the updated upstream dependency** that triggered the cascade
3. **Diff mentally**: what changed upstream? Does it affect this doc's content?
4. If yes:
   - Patch the affected sections
   - Preserve unaffected sections verbatim
   - Increment minor version
   - Update last_updated timestamp
5. If no:
   - Set status back to "approved" (the cascade was a false alarm)
   - Log: `[TIMESTAMP] [DOC] cascade_skip {doc_name} | reason: upstream change does not affect content`
6. **Never rewrite from scratch** unless user explicitly asks

## How to Read a Document (as another agent)

1. Parse the YAML frontmatter to get metadata
2. Check status: if "empty", this doc hasn't been filled yet — stop and report
3. Read the markdown body for content
4. Use the `depends_on` list to understand what informed this document
5. Treat "draft" documents as provisional — they haven't been reviewed yet

## Section Markers

If a section can't be filled (missing input), use:

```markdown
<!-- TODO: needs {input_description} from {upstream_doc} -->
```

If a section needs user decision:

```markdown
<!-- DECISION: {description of what user needs to decide} -->
```

These markers are searchable and help /review identify gaps.

## Log Documents (Special Rules)

Log documents (changelog, experiments-log, etc.) are append-only:
- New entries go at the TOP (newest first)
- Never edit or delete existing entries
- Each entry has its own date and author
- Format:

```markdown
## [YYYY-MM-DD] Entry Title
**Author:** agent-name
**Context:** what triggered this entry

Entry content here.

---
```

## Tracker Documents (Special Rules)

Tracker documents (metrics-dashboard, financial-tracker, etc.) contain tables or structured data:
- Rows can be added, updated, or marked as resolved
- Never delete rows — mark them as "closed" or "resolved"
- Always include last_updated in each row
- These docs don't go through the normal draft → approved flow
  - They start as "draft" and stay "draft" (they're always changing)
  - They become "approved" only when the project reaches a milestone

## Anti-Patterns

```
❌ Skipping metablock updates — every write must update the metablock date and status
❌ Deleting entries from log documents — logs are append-only, never remove history
❌ Setting a document to "approved" without going through /approve command
❌ Editing frozen documents without cascade awareness — frozen docs trigger full cascade
❌ Overwriting a snapshot without reading the current version first
❌ Treating tracker documents like snapshots — never wipe tracker tables, only add/update rows
```
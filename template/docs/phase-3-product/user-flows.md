---
document: user-flows
phase: 3-product
type: snapshot
status: empty
created_by: product-architect
depends_on: [prd]
feeds_into: [pages-screens-map, ui-ux-specs, technical-architecture, data-model, api-reference, user-facing-docs-faq]
---

# User Flows

## Core Flows

> TODO: Step-by-step for each critical user path.
> For each flow:
> 1. **Flow name** (e.g., "New User Signup")
> 2. **Trigger**: what initiates the flow
> 3. **Steps**: numbered sequence with [IF/ELSE] decision points
> 4. **Success state**: what user sees when done
> 5. **Failure states**: what can go wrong at each step
>
> Minimum flows:
> - Signup / Onboarding
> - Core action (the main thing users do)
> - Billing / Subscription
> - Settings / Profile management
> - Password reset / Account recovery

## Edge Cases

> TODO: | Scenario | Expected Behavior | Error Message | Recovery Path |
> Cover: network failure, invalid input, expired session, payment failure,
> rate limiting, concurrent edits.

## Flow Diagrams

> TODO: ASCII or mermaid diagrams for 2-3 most complex flows.
> ```mermaid
> graph TD
>   A[Landing Page] --> B{Has Account?}
>   B -->|Yes| C[Login]
>   B -->|No| D[Signup]
>   D --> E[Onboarding]
>   E --> F[Dashboard]
>   C --> F
> ```
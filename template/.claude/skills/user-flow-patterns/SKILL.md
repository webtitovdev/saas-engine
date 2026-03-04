---
name: user-flow-patterns
description: Standard SaaS user flows. Signup, onboarding, core loop, billing, settings. Patterns for user-flows and pages-screens-map docs.
user-invocable: false
---

# User Flow Patterns

Reference for agents filling user-flows and pages-screens-map documents.

## Core Flows Every SaaS Needs

### 1. Signup Flow

```
Landing Page -> Signup Form -> Email Verification -> Welcome Screen -> Onboarding
```

Rules:
- Max 3 form fields (email, password, name). Collect everything else later.
- Offer Google/GitHub OAuth. SSO boosts signup completion ~20%.
- Email verification can be deferred — let user in immediately, verify later.
- Welcome screen: ask 1-2 segmentation questions (role, goal) to personalize onboarding.
- Every extra field costs ~7% conversion.

### 2. Onboarding Flow

```
Welcome Screen -> Segmentation (role/goal) -> Guided Setup -> Aha Moment -> Activation
```

Key concepts:
- Aha Moment: first time user experiences core value. Define precisely per product.
- Time-to-Value (TTV): minimize time from signup to aha moment.
- Onboarding checklist: 3-5 items with progress bar.
- Pre-load demo data. Empty dashboards kill activation.
- Progressive disclosure: hide advanced features, reveal as user progresses.
- Celebration micro-animation on first success (confetti, checkmark, sound).

### 3. Core Loop

```
Dashboard -> [Primary Action] -> Result/Feedback -> Dashboard (repeat)
```

The "job" users hired the product to do. Must be:
- Reachable in 1-2 clicks from dashboard
- Satisfying — show result immediately
- Repeatable — user returns daily/weekly

Design the core loop before anything else. Everything supports it.

### 4. Billing Flow

```
Plan Selection -> Payment Info -> Confirmation -> Active Subscription
```

Sub-flows:
- Upgrade: current plan -> plan comparison -> select new plan -> confirm -> immediate access
- Downgrade: current plan -> select lower plan -> show what they lose -> confirm -> effective at period end
- Cancel: settings -> cancel button -> retention survey -> offer discount/pause -> confirm cancel
- Payment failure: failed charge -> email notification -> grace period (3-7 days) -> retry -> suspend if unresolved

Rules:
- Always show what user gains (upgrade) or loses (downgrade) explicitly
- Cancellation should ask why (1 question) but never block the action
- Offer "pause subscription" as alternative to cancel
- Send dunning emails on payment failure (day 1, 3, 7)

### 5. Invitation and Team Flow

```
Settings -> Team -> Invite by Email -> Invitee receives email -> Accept -> Join workspace
```

Role model (typical):
- Owner: full access, billing, can delete workspace
- Admin: manage members, settings, no billing
- Member: use product, no admin access
- Viewer (optional): read-only access

Rules:
- Invitation link should expire (7 days default)
- Show pending invitations in team settings
- Allow resending invitation
- New member should get abbreviated onboarding (skip workspace setup)

### 6. Settings Flow

```
Settings Hub -> [Category] -> Edit -> Save -> Confirmation
```

Standard settings categories:
- Profile: name, email, avatar, password change
- Workspace: name, logo, default preferences
- Team: members, roles, invitations
- Billing: plan, payment method, invoices, usage
- Notifications: email preferences, in-app notification settings
- Integrations: connected apps, API keys
- Security: 2FA, sessions, audit log (enterprise)

### 7. Password Reset Flow

```
Login Page -> "Forgot password" -> Enter email -> Receive link -> Set new password -> Login
```

Rules:
- Reset link expires in 1 hour
- Invalidate link after use
- Don't reveal whether email exists in system (security)
- After reset, redirect to login (not auto-login, for security)

### 8. Error and Edge Case Flows

- 404 Page: friendly message + link to dashboard
- 403 Forbidden: explain why, link to upgrade if feature-gated
- Expired session: redirect to login, preserve intended URL, redirect back after login
- Offline state: show cached data if possible, banner "you are offline"
- Rate limited: show friendly message with retry timer

## Standard Page Inventory

Every SaaS product needs at minimum these pages:

```
Public pages (no auth):
  /               Landing page
  /pricing        Pricing page
  /login          Login form
  /signup         Registration form
  /reset-password Password reset
  /blog           Blog listing (optional for MVP)
  /docs or /help  Help center (can be external link)

Authenticated pages:
  /dashboard      Main dashboard (core loop entry)
  /[resource]     Core resource pages (e.g., /projects, /documents)
  /[resource]/:id Single resource view/edit
  /settings       Settings hub
  /settings/team  Team management
  /settings/billing  Billing and subscription
  /onboarding     Onboarding flow (shown once)

Admin pages (if applicable):
  /admin          Admin dashboard
  /admin/users    User management
```

## Flow Documentation Format

When filling user-flows doc, use this format per flow:

```
## Flow: [Name]
Trigger: [What starts the flow]
Actor: [Who performs it — user role]
Happy path:
  1. User does X
  2. System shows Y
  3. User does Z
  4. System confirms with W
Error paths:
  - If [condition]: show [error], user can [recovery action]
  - If [condition]: redirect to [page]
Exit points:
  - User can abandon at step N by [action]
Success criteria:
  - [What defines successful completion]
```

## Anti-Patterns

- Requiring email verification before any product access
- Onboarding tour longer than 60 seconds
- Empty states with just "No data yet" and no guidance
- Settings scattered across multiple unrelated pages
- Cancel flow that hides the cancel button or requires contacting support
- Core action buried 3+ clicks deep from dashboard
---
name: testing-patterns
description: SaaS testing strategy, test pyramid, unit/integration/e2e patterns for Next.js + Supabase. Used when writing tests, defining testing strategy in dev-conventions, or implementing test tasks in /dev.
user-invocable: false
---

# Testing Patterns for SaaS

## Test Pyramid

```
         ╱╲
        ╱ E2E ╲          5-10 critical flows (Playwright)
       ╱────────╲
      ╱Integration╲      20-40 API + component tests (Vitest + Testing Library)
     ╱──────────────╲
    ╱   Unit Tests    ╲   100+ pure functions + utils (Vitest)
   ╱────────────────────╲
```

**Budget rule**: 70% unit, 20% integration, 10% e2e.

## Stack

| Layer | Tool | Config |
|-------|------|--------|
| Unit + Integration | Vitest | `vitest.config.ts` with `@vitejs/plugin-react` |
| Component | React Testing Library | `@testing-library/react` + `@testing-library/jest-dom` |
| E2E | Playwright | `playwright.config.ts`, runs against dev server |
| API route testing | Vitest | Direct import of route handlers, mock NextRequest |
| DB testing | Vitest + test DB | Separate Supabase project or local Docker |
| Coverage | v8 via Vitest | `--coverage` flag, target 80%+ for business logic |

## File Naming & Location

```
src/
  lib/
    billing.ts
    billing.test.ts          ← unit test, co-located
  app/
    api/
      users/
        route.ts
        route.test.ts        ← API integration test, co-located
  components/
    PricingCard.tsx
    PricingCard.test.tsx     ← component test, co-located
tests/
  e2e/
    auth.spec.ts             ← e2e tests in dedicated folder
    onboarding.spec.ts
    billing.spec.ts
  fixtures/
    users.ts                 ← shared test data
    plans.ts
  helpers/
    db.ts                    ← test DB setup/teardown
    auth.ts                  ← mock auth helpers
```

**Convention**: Unit/integration tests live next to source. E2E tests live in `tests/e2e/`.

## Unit Test Patterns

### Pure functions

```typescript
// src/lib/billing.test.ts
import { describe, it, expect } from 'vitest';
import { calculateProration } from './billing';

describe('calculateProration', () => {
  it('returns full price on day 1', () => {
    expect(calculateProration(100, 1, 30)).toBe(100);
  });

  it('returns half price mid-cycle', () => {
    expect(calculateProration(100, 15, 30)).toBeCloseTo(50);
  });

  it('returns 0 on last day', () => {
    expect(calculateProration(100, 30, 30)).toBeCloseTo(3.33);
  });
});
```

### Testing with date/time

```typescript
import { describe, it, expect, vi, afterEach } from 'vitest';

describe('subscription expiry', () => {
  afterEach(() => vi.useRealTimers());

  it('detects expired subscription', () => {
    vi.setSystemTime(new Date('2025-02-01'));
    const sub = { expires_at: '2025-01-31T23:59:59Z' };
    expect(isExpired(sub)).toBe(true);
  });
});
```

## Integration Test Patterns

### API Route Testing

```typescript
// src/app/api/users/route.test.ts
import { describe, it, expect, vi } from 'vitest';
import { GET, POST } from './route';
import { NextRequest } from 'next/server';

// Mock Supabase
vi.mock('@/lib/supabase/server', () => ({
  createClient: () => ({
    from: () => ({
      select: () => ({ data: [{ id: '1', email: 'test@test.com' }], error: null }),
      insert: () => ({ data: { id: '2' }, error: null }),
    }),
    auth: { getUser: () => ({ data: { user: { id: '1' } }, error: null }) },
  }),
}));

describe('GET /api/users', () => {
  it('returns users list', async () => {
    const req = new NextRequest('http://localhost/api/users');
    const res = await GET(req);
    const data = await res.json();
    expect(res.status).toBe(200);
    expect(data).toHaveLength(1);
  });
});

describe('POST /api/users', () => {
  it('creates user with valid data', async () => {
    const req = new NextRequest('http://localhost/api/users', {
      method: 'POST',
      body: JSON.stringify({ email: 'new@test.com', name: 'Test' }),
    });
    const res = await POST(req);
    expect(res.status).toBe(201);
  });
});
```

### Component Testing

```typescript
// src/components/PricingCard.test.tsx
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { PricingCard } from './PricingCard';

describe('PricingCard', () => {
  const plan = { name: 'Pro', price: 29, features: ['Unlimited projects', 'API access'] };

  it('renders plan details', () => {
    render(<PricingCard plan={plan} />);
    expect(screen.getByText('Pro')).toBeInTheDocument();
    expect(screen.getByText('$29/mo')).toBeInTheDocument();
  });

  it('calls onSelect when CTA clicked', async () => {
    const onSelect = vi.fn();
    render(<PricingCard plan={plan} onSelect={onSelect} />);
    await userEvent.click(screen.getByRole('button', { name: /get started/i }));
    expect(onSelect).toHaveBeenCalledWith('Pro');
  });
});
```

## E2E Test Patterns

### Auth Flow

```typescript
// tests/e2e/auth.spec.ts
import { test, expect } from '@playwright/test';

test.describe('Authentication', () => {
  test('signup → verify → login flow', async ({ page }) => {
    await page.goto('/signup');
    await page.fill('[name="email"]', 'test@example.com');
    await page.fill('[name="password"]', 'SecurePass123!');
    await page.click('button[type="submit"]');
    await expect(page).toHaveURL('/verify-email');

    // Simulate email verification (test helper)
    await page.goto('/api/test/verify-email?email=test@example.com');

    await page.goto('/login');
    await page.fill('[name="email"]', 'test@example.com');
    await page.fill('[name="password"]', 'SecurePass123!');
    await page.click('button[type="submit"]');
    await expect(page).toHaveURL('/dashboard');
  });
});
```

### Billing Flow (Stripe)

```typescript
// tests/e2e/billing.spec.ts
import { test, expect } from '@playwright/test';

test.describe('Billing', () => {
  test('upgrade plan flow', async ({ page }) => {
    // Login first (use helper)
    await loginAs(page, 'free-user@test.com');

    await page.goto('/settings/billing');
    await page.click('text=Upgrade to Pro');

    // Stripe Checkout redirect (use test mode)
    await expect(page).toHaveURL(/checkout\.stripe\.com/);

    // Fill Stripe test card
    const stripeFrame = page.frameLocator('iframe[name*="stripe"]');
    await stripeFrame.locator('[name="cardNumber"]').fill('4242424242424242');
    await stripeFrame.locator('[name="cardExpiry"]').fill('12/30');
    await stripeFrame.locator('[name="cardCvc"]').fill('123');
    await page.click('button:has-text("Subscribe")');

    // Return to app
    await expect(page).toHaveURL('/settings/billing?success=true');
    await expect(page.locator('.plan-badge')).toHaveText('Pro');
  });
});
```

## Testing Supabase RLS

```typescript
// tests/helpers/db.ts
import { createClient } from '@supabase/supabase-js';

export function createTestClient(userId: string) {
  return createClient(
    process.env.SUPABASE_URL!,
    process.env.SUPABASE_ANON_KEY!,
    { global: { headers: { Authorization: `Bearer ${createTestJWT(userId)}` } } }
  );
}

// Test that RLS prevents cross-tenant access
describe('RLS: projects table', () => {
  it('user can only read own projects', async () => {
    const clientA = createTestClient('user-a');
    const clientB = createTestClient('user-b');

    // User A creates a project
    await clientA.from('projects').insert({ name: 'Secret', tenant_id: 'tenant-a' });

    // User B cannot see it
    const { data } = await clientB.from('projects').select('*');
    expect(data).toHaveLength(0);
  });
});
```

## Testing Webhooks

```typescript
// src/app/api/webhooks/stripe/route.test.ts
import { POST } from './route';
import { NextRequest } from 'next/server';
import Stripe from 'stripe';

function createWebhookEvent(type: string, data: object): string {
  // Build a fake Stripe event payload
  return JSON.stringify({
    id: 'evt_test',
    type,
    data: { object: data },
  });
}

describe('Stripe webhook', () => {
  it('handles checkout.session.completed', async () => {
    const body = createWebhookEvent('checkout.session.completed', {
      customer: 'cus_123',
      subscription: 'sub_456',
      metadata: { userId: 'user-1', planId: 'pro' },
    });

    const req = new NextRequest('http://localhost/api/webhooks/stripe', {
      method: 'POST',
      body,
      headers: { 'stripe-signature': 'test_sig' },
    });

    // Mock signature verification in test
    const res = await POST(req);
    expect(res.status).toBe(200);
  });
});
```

## Coverage Targets

| Category | Target | Rationale |
|----------|--------|-----------|
| Business logic (`lib/`) | 90%+ | Revenue-critical code |
| API routes | 80%+ | Contract with frontend |
| Components (interactive) | 70%+ | User-facing, catch regressions |
| Components (presentational) | 50%+ | Lower risk, mostly visual |
| E2E critical paths | 100% of happy paths | Signup, login, core action, billing |
| Utility functions | 95%+ | Easy to test, high leverage |

## Scripts in package.json

```json
{
  "scripts": {
    "test": "vitest run",
    "test:watch": "vitest",
    "test:coverage": "vitest run --coverage",
    "test:e2e": "playwright test",
    "test:e2e:ui": "playwright test --ui"
  }
}
```

## When to Write Tests (Decision Guide)

```
Is it business logic (billing, permissions, data transforms)?  → ALWAYS unit test
Is it an API route?                                            → ALWAYS integration test
Is it a form with validation?                                  → Component test
Is it a critical user flow (auth, payment, core action)?       → E2E test
Is it a presentational component?                              → Test only if complex logic
Is it a simple wrapper/layout?                                 → Skip
```

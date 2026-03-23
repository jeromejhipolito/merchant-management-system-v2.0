---
format_version: 3
id: e2e-auth-provisioning-cookie-injection
title: E2E Auth Provisioning via e2e-setup.php + Playwright Cookie Injection
domain: testing
priority: high
tags:
  - playwright
  - e2e
  - auth
  - cookie
  - jwt
  - passport
  - next-middleware
created: 2026-03-01
branch: master
plan: 2026-02-28-lob-filters-crud-wiring
test_results:
  browser_e2e: 13/14 passed (1 skipped — empty DB for detail panel)
  auth: real JWT via e2e-setup.php
  api_calls: all HTTP 200, zero console errors
---

## Context

The merchant-v2-test frontend is protected by a Next.js middleware (`src/middleware.js`) that redirects to `/login` if the `mms_access_token` cookie is absent. During Playwright E2E testing, the normal PKCE OAuth2 flow (which requires a browser redirect, session storage, and user interaction) cannot be automated without complex interception. Previous E2E attempts were blocked entirely by this auth wall.

The breakthrough solution: use an `e2e-setup.php` script on the Laravel backend to generate a real Passport access token programmatically, then inject it directly as a cookie into the Playwright browser context before navigating.

## How It Works

### Step 1: Backend Token Generation (e2e-setup.php)

A PHP script placed in the Laravel backend's `public/` directory generates a real OAuth access token for a test admin user:

```php
<?php
// public/e2e-setup.php
// SAFETY: Only runs when APP_ENV=local
if ($_ENV['APP_ENV'] !== 'local' && env('APP_ENV') !== 'local') {
    http_response_code(403);
    echo json_encode(['error' => 'Not allowed in production']);
    exit;
}

require __DIR__ . '/../vendor/autoload.php';
$app = require_once __DIR__ . '/../bootstrap/app.php';
$app->make(\Illuminate\Contracts\Console\Kernel::class)->bootstrap();

use App\Models\User;
use Laravel\Passport\ClientRepository;

// Find or use known test admin
$user = User::where('email', 'admin@test.com')->firstOrFail();

// Generate token via Passport — real JWT, not a fake
$client = app(ClientRepository::class)->personalAccessClients()->first();
$tokenResult = $user->createToken('e2e-test-session');

header('Content-Type: application/json');
echo json_encode([
    'access_token' => $tokenResult->accessToken,
    'token_type'   => 'Bearer',
    'user_id'      => $user->id,
    'email'        => $user->email,
]);
```

This produces a real, signed Laravel Passport JWT that passes all backend middleware checks.

### Step 2: Cookie Injection in Playwright

The Playwright script fetches the token from the backend script, then injects it as the `mms_access_token` cookie before navigating to any protected page:

```js
import { chromium } from 'playwright'

const BACKEND_SETUP_URL = 'http://merchant-management-system.test/e2e-setup.php'
const FRONTEND_URL = 'http://localhost:3000'
const COOKIE_NAME = 'mms_access_token'

const browser = await chromium.launch({ headless: true })

// 1. Fetch real token from backend setup script
const tokenRes = await fetch(BACKEND_SETUP_URL)
const { access_token } = await tokenRes.json()

// 2. Create context and inject cookie before any navigation
const context = await browser.newContext()
await context.addCookies([{
  name: COOKIE_NAME,
  value: access_token,
  domain: 'localhost',
  path: '/',
  httpOnly: false,
  secure: false,
  sameSite: 'Lax'
}])

const page = await context.newPage()

// 3. Navigate directly to protected page — middleware sees cookie, no redirect
await page.goto(`${FRONTEND_URL}/lob`)
await page.waitForLoadState('networkidle')
// Page loads directly into /lob, not /login
```

### Why This Works

The Next.js middleware in `src/middleware.js` only checks for cookie existence:

```js
// src/middleware.js
const token = request.cookies.get('mms_access_token')?.value

if (!token && !isPublicPath) {
  return NextResponse.redirect(new URL('/login', request.url))
}
```

It does NOT validate the JWT signature or expiry — that happens only on API calls. As long as the cookie is present with any non-empty value, the middleware allows navigation. However, injecting a real Passport token is critical because all subsequent API calls from the page (via `src/lib/api.js` axios interceptor) attach it as a Bearer token:

```js
// src/lib/api.js
api.interceptors.request.use(config => {
  const token = getToken()  // reads from 'mms_access_token' cookie via js-cookie
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})
```

A fake token would cause all API calls to return 401, triggering a refresh attempt and then a redirect to `/login`. Using the real Passport token means all 6 CRUD endpoints return HTTP 200 with real data.

### The Skipped Test (Detail Panel — Empty DB)

One of the 14 E2E scenarios was skipped because the test database had no pre-seeded LOB categories to click into for the detail panel. This is expected: the E2E tests that exercise the sidebar detail panel require at least one existing record in the database. For future runs, either:

1. Pre-seed the database before the E2E run via a seeder called from `e2e-setup.php`, or
2. Create a record via the Create form in an earlier test step, then click it.

## Implementation Details

### Cookie Name

The cookie name `mms_access_token` is defined in `src/lib/auth.js`:

```js
const TOKEN_KEY = 'mms_access_token'

export function getToken () {
  return Cookies.get(TOKEN_KEY) || null
}
```

This must match exactly in the Playwright `addCookies` call.

### Cookie Domain for localhost

When the frontend runs on `localhost:3000`, the cookie domain must be `'localhost'` (no port). The browser ignores the port when matching cookies to domains for HTTP requests.

```js
await context.addCookies([{
  name: 'mms_access_token',
  value: access_token,
  domain: 'localhost',   // NOT 'localhost:3000'
  path: '/',
  httpOnly: false,       // Must be false — js-cookie reads it from JS
  secure: false,         // false for http://localhost
  sameSite: 'Lax'
}])
```

### APP_ENV Safety Gate

The `e2e-setup.php` script must enforce `APP_ENV=local` check before executing. This prevents the script from being used on staging or production even if accidentally deployed. The check uses both `$_ENV` and Laravel's `env()` helper since the Laravel app may not be fully bootstrapped at the top of the script.

### Token Lifetime

Passport personal access tokens have a long lifetime (default 1 year for personal tokens). This means the same token works for the entire E2E run without needing refresh.

### Alternative: Password Grant Token

If the personal access client is not configured, use password grant instead:

```bash
curl -X POST http://merchant-management-system.test/oauth/token \
  -d "grant_type=password&client_id=CLIENT_ID&username=admin@test.com&password=PASSWORD"
```

The password grant produces a standard access token that works identically for cookie injection.

### Cross-References

- Middleware: `src/middleware.js` (cookie existence check)
- Auth module: `src/lib/auth.js` (cookie name `mms_access_token`, js-cookie reads)
- API client: `src/lib/api.js` (Bearer token attachment in request interceptor)
- Backend: `merchant-management-system` (Laravel Passport OAuth2)
- Related: `docs/knowledge/merchant-management-system-v2.0/master/QA-UI-INTEGRATION-TESTING-2026-02-28-lob-filters-crud-wiring.md`

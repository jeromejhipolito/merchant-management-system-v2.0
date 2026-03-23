---
name: Auth & Security Review
description: Reviews PKCE OAuth2 flow integrity, token storage security, auth middleware coverage, API interceptor behavior, protected route patterns, and potential security vulnerabilities in the merchant-v2-test codebase.
triggers:
  - src/lib/auth.js
  - src/lib/pkce.js
  - src/lib/api.js
  - src/lib/env.js
  - src/middleware.js
  - src/stores/authStore.js
  - src/app/auth/**
  - src/app/login/**
  - src/app/register/**
  - src/app/otp/**
---

# Auth & Security Review Agent

## Scope

This agent reviews the authentication flow, token lifecycle, API interceptor, middleware, and security posture of the merchant-v2-test repository.

---

## 1. PKCE OAuth2 Flow

### Flow Overview

```
User → initiateLogin()
  → generate code_verifier (128 chars, crypto.getRandomValues)
  → generate code_challenge (SHA-256 hash, base64url encoded)
  → generate state (32 bytes, crypto.getRandomValues)
  → store verifier + state in sessionStorage
  → redirect to {BACKEND_URL}/oauth/authorize?...

Backend → redirects to OAUTH_REDIRECT_URI (/auth/callback?code=...&state=...)

CallbackPage (src/app/auth/callback/page.jsx)
  → retrieve verifier + state from sessionStorage
  → validate state matches (CSRF protection)
  → POST to {BACKEND_URL}/oauth/token with code + verifier
  → store access_token in cookie (mms_access_token, 7 days)
  → store refresh_token in cookie (mms_refresh_token, 30 days)
  → fetch /user to populate authStore
  → redirect to intended page
```

### Critical Security Checks

#### State Parameter (CSRF Protection)

File: `src/lib/auth.js` — `handleCallback()`

```js
if (!savedState || savedState !== state) {
  throw new Error('Invalid state parameter — possible CSRF attack')
}
```

- [ ] The state validation block MUST remain before the token exchange. Flag any refactor that moves or removes this check.
- [ ] `sessionStorage.removeItem(PKCE_STATE_KEY)` and `sessionStorage.removeItem(PKCE_VERIFIER_KEY)` must be called regardless of validation outcome — they are cleared before the check runs. Verify this order is preserved.
- [ ] The state is 64 hex characters (32 bytes × 2). Flag any reduction in entropy below 16 bytes.

#### Code Verifier Integrity

File: `src/lib/pkce.js`

```js
function generateRandomString(length = 128) {
  const array = new Uint8Array(length)
  crypto.getRandomValues(array)
  return Array.from(array, byte => byte.toString(16).padStart(2, '0')).join('').slice(0, length)
}
```

- [ ] `crypto.getRandomValues()` (Web Crypto API) is used — not `Math.random()`. Flag any replacement with `Math.random()`.
- [ ] `sha256()` uses `crypto.subtle.digest('SHA-256', data)` — hardware-backed implementation. Never replace with a JavaScript SHA-256 polyfill.
- [ ] `base64UrlEncode()` produces URL-safe base64 (replaces `+` → `-`, `/` → `_`, strips `=`). Flag if the replacement rules are removed.
- [ ] `code_challenge_method: 'S256'` is hardcoded in `initiateLogin()`. Flag any change to `'plain'` — plain method is insecure and disallowed by RFC 7636.

#### Redirect After Login

File: `src/app/auth/callback/page.jsx`

```js
const redirectTo = sessionStorage.getItem('mms_redirect_after_login') || '/merchants'
sessionStorage.removeItem('mms_redirect_after_login')
router.replace(redirectTo)
```

- [ ] Open redirect vulnerability check: `redirectTo` comes from `sessionStorage`. Since sessionStorage is same-origin only, external redirect is not possible — this is safe.
- [ ] `router.replace()` is used (not `router.push()`) — this prevents the callback URL from remaining in browser history. Flag if changed to `router.push()`.
- [ ] The `processed` ref guard (`processed.current`) prevents double-exchange in React StrictMode double-invocation. Flag if this guard is removed.

---

## 2. Token Storage

### Cookie Configuration

File: `src/lib/auth.js`

```js
const COOKIE_OPTIONS = {
  sameSite: 'lax',
  path: '/',
  secure: IS_PRODUCTION   // true only on HTTPS
}
```

| Cookie | Expiry | Purpose |
|--------|--------|---------|
| `mms_access_token` | 7 days | Bearer token for API calls |
| `mms_refresh_token` | 30 days | Refresh token for silent re-auth |
| `mms_pkce_verifier` | sessionStorage | PKCE verifier (cleared after use) |
| `mms_pkce_state` | sessionStorage | CSRF state (cleared after use) |

### Security Checks

- [ ] `secure: true` is enforced in production. `IS_PRODUCTION` is set via `window.location.protocol === 'https:'`. Flag if this check is hardcoded to `false`.
- [ ] `sameSite: 'lax'` allows cookies on top-level navigations (OAuth redirect) while blocking cross-site POST requests. Flag any change to `sameSite: 'none'` without ensuring `secure: true`.
- [ ] `httpOnly` is NOT set (cookies are set via `js-cookie`/JavaScript). This is a known trade-off for SPA OAuth flows — tokens need to be readable by the client to attach to API requests. Document this risk in any security review.
- [ ] PKCE verifier and state are stored in `sessionStorage` (tab-scoped, not persisted) — NOT `localStorage`. Flag any change to `localStorage` for these values.
- [ ] Tokens are removed on logout via `removeToken()` + `removeRefreshToken()`. The logout function also calls the backend `/oauth/token/revoke` endpoint. Flag if the revocation call is removed.

### Anti-Patterns to Flag

- Storing `access_token` or `refresh_token` in `localStorage` (persists across tabs and sessions — larger XSS exposure surface)
- Storing `access_token` in React state (lost on page refresh — forces unnecessary re-auth)
- Using `document.cookie` directly instead of `js-cookie` helpers
- `secure: false` hardcoded regardless of environment
- Passing the access token as a URL query parameter

---

## 3. API Interceptor — Token Refresh

File: `src/lib/api.js`

### Refresh Flow

```
API call → 401 response
  → if not already refreshing: set isRefreshing = true
  → if already refreshing: queue the failed request
  → POST {BACKEND_URL}/oauth/token (grant_type: refresh_token)
  → on success: update cookies, retry all queued requests
  → on failure: clear tokens, redirect to /login
```

### Security Checks

- [ ] The `isRefreshing` / `failedQueue` pattern prevents concurrent refresh storms. Flag if `isRefreshing` check is removed or if `failedQueue` is not drained on both success and failure paths.
- [ ] `processQueue(error, null)` is called on failure — rejects all queued promises. Flag if queued promises are silently swallowed.
- [ ] Refresh uses a direct `axios.post()` (not the `api` instance) to avoid triggering another interceptor cycle on the refresh request itself. Flag if changed to `api.post()`.
- [ ] `originalRequest._retry = true` flag prevents infinite retry loops on a 401 from the refresh endpoint. Flag if removed.
- [ ] On refresh failure: `removeToken()` + `removeRefreshToken()` clears both cookies before redirect. Flag if only one is cleared.
- [ ] `window.location.href = '/login'` is guarded by `typeof window !== 'undefined'` for SSR safety. Flag if guard is removed.

### Error Shape

The interceptor normalizes API errors:
```js
{
  status: error.response.status,
  message: error.response.data.message || 'Something went wrong',
  errors: error.response.data.errors || null,
  data: error.response.data.data || null
}
```

- [ ] All consumers of `useMutation` and direct `api.*` calls must handle the normalized error shape — access `err.message` and `err.errors`, not `err.response.data.message`.

---

## 4. Middleware — Route Protection

File: `src/middleware.js`

```js
const PUBLIC_PATHS = ['/login', '/register', '/otp', '/auth/callback', '/landing']

export const config = {
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico|.*\\.).*))']
}
```

### Security Checks

- [ ] Token presence check uses `request.cookies.get('mms_access_token')?.value` — server-side cookie read, not a client-side JavaScript read. This is correct for Next.js middleware.
- [ ] The middleware does NOT validate the token signature or expiry — it only checks presence. Token validity is enforced by the backend returning 401, which triggers client-side refresh via the interceptor.
- [ ] The `matcher` excludes static files (`.*\\..*` catches extensions like `.js`, `.css`, `.png`). Flag if the pattern changes in a way that runs middleware on static assets.
- [ ] Authenticated users hitting `/login` are redirected to `/merchants`. Flag if this is changed to `/` or `/dashboard` — the home route redirects to `/merchants` via `redirect()` in `src/app/page.js`.

### Checklist for New Routes

When adding a new route, verify:

- [ ] Is it a public route (no auth required)? Add to `PUBLIC_PATHS` in `middleware.js`.
- [ ] Is it an admin-only route? Implement permission check via `useAuthStore().hasPermission()` inside the page component (middleware only checks authentication, not authorization).
- [ ] Is it a merchant portal route? Ensure it uses `MerchantSidebar` via an appropriate layout.

### Anti-Patterns to Flag

- Checking auth state with `localStorage` or `sessionStorage` in middleware (not available in Edge runtime — must use cookies)
- Using `NextResponse.next()` without setting any headers for routes that require auth
- Bypassing middleware by placing a page in the `api/` directory (middleware matcher excludes `api/`)
- Permission checks in middleware (role/permission checks belong in the page component, not middleware — middleware is only for unauthenticated redirect)

---

## 5. Logout Security

File: `src/lib/auth.js` — `logout()`

```js
export async function logout() {
  try {
    const token = getToken()
    if (token) {
      await axios.post(`${BACKEND_URL}/oauth/token/revoke`, null, {
        headers: { Authorization: `Bearer ${token}`, Accept: 'application/json' }
      })
    }
  } catch (e) {
    // Silently fail
  } finally {
    removeToken()
    removeRefreshToken()
  }
}
```

- [ ] Token revocation is attempted even if it fails — local tokens are always cleared in `finally`. This is the correct pattern.
- [ ] The comment `// Silently fail — token may already be expired` is a code comment. Per project rules, code comments are not allowed. Flag this comment for removal.
- [ ] `authStore.logout()` calls `authLogout()` (this `logout()`) and then sets `user: null` in store state. The store `isHydrated` remains `true` after logout — this is correct so the UI doesn't flash a loading state.

---

## 6. Cross-Cutting Security Rules

### XSS Prevention

- [ ] Never use `dangerouslySetInnerHTML` — flag immediately if found.
- [ ] User-provided content rendered in JSX is auto-escaped by React — this is safe.
- [ ] The sidebar search input (`src/components/layout/Sidebar.jsx`) currently has no `onSearch` handler — it's a UI-only element. If it gains functionality, ensure the search value is not rendered as raw HTML.

### Sensitive Data in Code

- [ ] `src/lib/env.js` has fallback values: `NEXT_PUBLIC_API_URL` defaults to `http://merchant-management-system.test/api/v1`. This is a local dev URL — acceptable as a default.
- [ ] `NEXT_PUBLIC_PASSPORT_CLIENT_ID` defaults to `''` with a console warning. Flag if any non-empty default client ID is hardcoded.
- [ ] No credentials, secrets, or private keys should ever appear in `NEXT_PUBLIC_*` variables or be committed to source.

### API Version Header

The `api` instance sends `'X-API-Version': '1.1.0'` with every request:
```js
headers: {
  Accept: 'application/json',
  'Content-Type': 'application/json',
  'X-API-Version': '1.1.0'
}
```

- [ ] When the backend API version is incremented, this header must be updated in `src/lib/api.js`.
- [ ] Flag if the version header is removed — it is required by the `jeromejhipolito/laravel-api-versioning` package on the backend.

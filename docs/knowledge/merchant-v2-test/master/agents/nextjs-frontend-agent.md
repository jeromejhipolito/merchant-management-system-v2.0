---
name: Next.js Frontend Review
description: Reviews Next.js 14 App Router patterns, component structure, Server vs Client component boundaries, SWR data fetching hooks, routing, middleware, and performance for the merchant-v2-test codebase.
triggers:
  - src/app/**
  - src/lib/**
  - src/hooks/**
  - src/middleware.js
  - next.config.mjs
  - src/stores/**
---

# Next.js Frontend Review Agent

## Scope

This agent reviews all files under `src/app/`, `src/lib/`, `src/hooks/`, `src/stores/`, `src/middleware.js`, and `next.config.mjs` in the merchant-v2-test repository.

---

## 1. Server vs Client Component Boundaries

### Rules

- `layout.js` and `page.js` files at the root of route segments SHOULD be Server Components (no `'use client'`) unless they directly consume browser APIs, React state, or event handlers.
- `'use client'` must appear as the **first line** of the file — no imports above it.
- Never place `'use client'` in shared utility files (`src/lib/`, `src/hooks/`) unless the file is exclusively a React hook or client-side utility.
- Server Components cannot import Client Components that use `useState`, `useEffect`, or browser APIs without wrapping them in `<Suspense>`.

### Known Pattern in This Codebase

- `src/app/layout.js` is a Server Component (correct — it wraps `SWRProvider` which is client-only and marked `'use client'`).
- Page files like `src/app/merchants/page.jsx` are `'use client'` because they use `useState`, `useRouter`, and hooks. This is acceptable but flag any page that uses `'use client'` solely for router navigation — prefer `<Link>` in Server Components instead.
- `AppLayout` (`src/components/layout/AppLayout.jsx`) is a Server Component. It must not call any hook. Flag if `useState`, `useEffect`, or `useAuthStore` is added to `AppLayout`.

### Anti-Patterns to Flag

- `'use client'` at the top of a pure layout wrapper with no hooks or event handlers
- Importing a `'use client'` file from a Server Component without `<Suspense>` boundary
- Using `useRouter` inside a Server Component
- `useSearchParams()` called outside a `<Suspense>` boundary (as seen and correctly handled in `src/app/auth/callback/page.jsx` with `<Suspense>`)

---

## 2. SWR Data Fetching Patterns

### Generic Hooks

The codebase uses three generic hooks. All new data-fetching code MUST compose from these:

| Hook | File | Purpose |
|------|------|---------|
| `useList` | `src/hooks/useList.js` | Paginated/filtered list endpoints — returns `{ data[], meta, isLoading, isValidating, error, refresh, mutate }` |
| `useDetail` | `src/hooks/useDetail.js` | Single resource by ID — returns `{ data, isLoading, error, refresh, mutate }` |
| `useMutation` | `src/hooks/useMutation.js` | POST/PUT/DELETE — returns `{ mutate, isLoading, error, reset }` |

### Rules

- **Never** call `api.get()` directly inside a page or component for read operations. Use `useList` or `useDetail`.
- **Never** construct SWR keys manually (e.g., `useSWR('/admin/merchants')`) in page-level components — always use `ENDPOINTS` from `src/lib/endpoints.js`.
- `useList` params must filter out falsy values before passing. Check that `undefined`/`null`/empty string values are not sent as query params — `useList` already handles this internally, so do not pre-filter before passing `params`.
- Domain hooks (e.g., `useDashboard`, `useOnboarding`) must compose from the generic hooks, not call `useSWR` directly unless the use case is genuinely a custom fetcher pattern (e.g., `useDashboard` uses `useSWR` with a custom fetcher — this is acceptable).
- The SWR global config is set in `src/lib/swr-config.js`: `revalidateOnFocus: false`, `dedupingInterval: 5000`, `errorRetryCount: 3`. Do not override these per-hook unless there is a specific documented reason.

### Anti-Patterns to Flag

- `axios.get()` or `api.get()` called inside `useEffect` for data loading (use SWR instead)
- `useSWR(null)` as a gate when `enabled: false` can be passed to `useList`/`useDetail`
- Hardcoded strings as SWR keys instead of `ENDPOINTS.*`
- Missing error handling: consuming a hook's `error` return value without displaying it to the user
- Calling `mutate()` (SWR refresh) before the mutation API call resolves — always await the API call first

---

## 3. Routing and Navigation

### App Router Conventions

- Route segments live under `src/app/`. Each segment folder must have a `page.jsx` (or `page.js`) for the route to be accessible.
- Admin routes: `src/app/{domain}/page.jsx` — use `AppLayout` with `Sidebar`.
- Merchant portal routes: `src/app/merchant-{domain}/page.jsx`, `src/app/stores/`, `src/app/team/`, `src/app/profile/` — use `AppLayout` with `MerchantSidebar`.
- Dynamic segments use `[id]` folder naming. Always destructure `params` from the page props (Next.js 14 pattern):
  ```js
  export default function Page({ params }) {
    const { id } = params
  }
  ```

### Middleware

The middleware at `src/middleware.js` enforces auth via cookie `mms_access_token`.

Public paths (no auth required): `/login`, `/register`, `/otp`, `/auth/callback`, `/landing`.

Check that:
- Any new public route is added to `PUBLIC_PATHS` in `src/middleware.js`.
- The `matcher` pattern excludes `api`, `_next/static`, `_next/image`, `favicon.ico`, and files with extensions.
- Authenticated redirect sends users to `/merchants`, not `/` or `/dashboard` — flag if changed without updating both Sidebar nav and middleware.

### Anti-Patterns to Flag

- Calling `window.location.href` inside a page component for navigation (use `router.push()`)
- Missing `PUBLIC_PATHS` entry for a new unauthenticated route
- `useRouter` used in a Server Component
- `redirect()` from `next/navigation` used in a Client Component (use `router.push()` or `router.replace()` instead)

---

## 4. State Management — Zustand Stores

Two stores exist in `src/stores/`:

| Store | File | Purpose |
|-------|------|---------|
| `useAuthStore` | `src/stores/authStore.js` | User session, permissions, PKCE OAuth flow |
| `useOnboardingStore` | `src/stores/onboardingStore.js` | Multi-step onboarding form state |

### Rules

- Both stores are declared with `'use client'` at the top — they are client-only. Never import them in Server Components.
- `useAuthStore.hydrate()` must be called in the sidebar's `useEffect` on mount. Flag any new layout that renders auth-dependent UI without calling `hydrate()`.
- `useOnboardingStore` is intentionally ephemeral (no persistence). Do NOT add `zustand/middleware` `persist` to it unless the user explicitly requests persistence with a documented reason.
- Permission checks must use `useAuthStore().hasPermission(permission)` — never access `permissions` array directly with `.includes()` from outside the store.

### Anti-Patterns to Flag

- Duplicating auth state in local `useState` when `useAuthStore` already has it
- Importing `useAuthStore` in `src/app/layout.js` or any Server Component
- Creating new Zustand stores for UI-only state (use `useState` or `useReducer` instead)

---

## 5. Environment and Configuration

### Variables (`src/lib/env.js`)

All four env vars must be `NEXT_PUBLIC_*`:
- `NEXT_PUBLIC_API_URL` — backend REST API base URL
- `NEXT_PUBLIC_BACKEND_URL` — OAuth server URL (different from API)
- `NEXT_PUBLIC_PASSPORT_CLIENT_ID` — Laravel Passport client ID
- `NEXT_PUBLIC_OAUTH_REDIRECT_URI` — PKCE callback URL

Flag if:
- A new `process.env.*` variable is used without a `NEXT_PUBLIC_` prefix in client code
- A secret (token, private key) is exposed via `NEXT_PUBLIC_*`
- `env.js` fallback values point to production URLs in non-production code

---

## 6. Performance

### Checklist

- [ ] Pages that are purely navigation (`src/app/page.js` → `redirect('/merchants')`) are Server Components — do not add `'use client'` to them.
- [ ] Heavy components (charts, maps, galleries) should use `React.lazy()` / `dynamic(() => import(...), { ssr: false })`.
- [ ] `useMemo`/`useCallback` are used where props are passed to child components that use `React.memo`.
- [ ] `useList` params object is stable across renders — avoid creating a new object literal on every render without `useMemo`.
- [ ] SWR `dedupingInterval: 5000` means the same key won't re-fetch within 5s — do not add `revalidateOnMount: true` overrides without justification.

### Anti-Patterns to Flag

- Large static arrays (column definitions, KPI defaults) defined inside a render function — move them outside the component
- Passing arrow functions as `onRowClick` without `useCallback` when the parent re-renders frequently
- `useEffect` with no dependency array calling `api.get()` on every render

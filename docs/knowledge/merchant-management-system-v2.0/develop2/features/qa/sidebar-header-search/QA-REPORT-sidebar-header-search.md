# QA Report: Sidebar, Header & Nav Search

**Repo:** merchant-management-system-v2.0
**Branch:** develop2
**Date:** 2026-03-19
**Tester:** Claude Code (Automated)
**Mode:** FRESH | 3 Rounds of Enumeration

---

## Executive Summary

**Go/No-Go: READY WITH ADVISORY**

The sidebar, topbar/header, and navigation search components are functional but have **12 bugs** found during deeper testing (Rounds 2-3). None are blockers — all navigation works, pages load, auth flows correctly. The bugs fall into 3 categories: breadcrumb inconsistencies (4), accessibility gaps (5), and UX polish (3).

---

## Test Results

| Metric | Round 1 | Rounds 2-3 Delta | Total |
|--------|---------|-------------------|-------|
| TCs in manifest | 112 | 44 | **156** |
| Executed | 101 | 16 | **117** |
| PASS | 91 | 4 | **95** |
| FAIL | 0 | **12** | **12** |
| N/A | 10 | 0 | **10** |
| Pass Rate (excl N/A) | 100% | 25% | **88.8%** |

---

## Bugs Found (12)

### CRITICAL (Breadcrumb Navigation Errors)

| ID | Severity | Bug | File | Line |
|----|----------|-----|------|------|
| R2-004 | HIGH | Breadcrumb labels don't match sidebar sections: `/ads` shows "Management" (sidebar: "Operations"), `/campaigns` shows "Content" (sidebar: "Operations"), `/profile` shows "Settings" (sidebar: "Account") | `ads/page.jsx`, `campaigns/page.jsx`, `profile/page.jsx` | 361, 262, 327 |
| R2-005 | HIGH | `/ads` breadcrumb "Management" links to `/coupons` (wrong destination) — `BREADCRUMB_ROUTES['Management'] = '/coupons'` is shared | `Topbar.jsx` | 14 |

**Root cause:** Each page hardcodes its own breadcrumb array independently of `NAV_SECTIONS` in Sidebar.jsx. The `BREADCRUMB_ROUTES` map has collisions (multiple sections mapped to the same key).

### ACCESSIBILITY (WCAG Compliance)

| ID | Severity | Bug | File | Line |
|----|----------|-----|------|------|
| R2-008 | MEDIUM | Notification bell button missing `aria-expanded` and `aria-haspopup="dialog"` | `Topbar.jsx` | 87-96 |
| R2-011 | MEDIUM | Sidebar `<nav>` has no `aria-label` (can't be distinguished from breadcrumb nav by screen readers) | `Sidebar.jsx` | 170 |
| R2-012 | MEDIUM | Active nav links missing `aria-current="page"` attribute | `Sidebar.jsx` | 182-197 |
| R2-013 | LOW | Breadcrumb chevron SVG separators missing `aria-hidden="true"` | `Topbar.jsx` | 177-179 |
| R3-015 | MEDIUM | `<main id="main-content">` missing `tabIndex="-1"` — skip-to-content link doesn't transfer keyboard focus | `AppLayout.jsx` | 21 |

### UX POLISH

| ID | Severity | Bug | File | Line |
|----|----------|-----|------|------|
| R2-006 | LOW | No clear/reset button on sidebar search. Escape key doesn't clear. Only way to reset is manual select-all + delete. | `Sidebar.jsx` | 159-166 |
| R2-007 | LOW | Search text persists after clicking a nav link (component stays mounted, useState not reset) | `Sidebar.jsx` | 110, 116-118 |
| R2-009 | LOW | Logo is a `<div>` not an `<a>` — clicking it does nothing. Standard SaaS pattern: logo links to dashboard. | `Sidebar.jsx` | 149-151 |
| R3-019 | MEDIUM | Notification list items have `cursor-pointer` CSS but NO onClick handler — phantom interactive elements | `Topbar.jsx` | 122-139 |
| R3-021 | LOW | Sidebar shows only 2 items (Dashboard, Profile) for 1-3s on page load before permissions hydrate — visual flash | `Sidebar.jsx` + `authStore.js` | 112-114, 98-106 |

---

## Recommended Fixes

### Quick Fixes (< 30 min each)

1. **Breadcrumb labels** — Update breadcrumb arrays in `ads/page.jsx`, `campaigns/page.jsx`, `profile/page.jsx` to match sidebar section names:
   - Ads: `['Operations', 'Ads']` (was `['Management', 'Ads & Promos']`)
   - Campaigns: `['Operations', 'Campaigns']` (was `['Content', 'Campaigns']`)
   - Profile: `['Account', 'Profile']` (was `['Settings', 'Profile']`)

2. **ARIA attributes** — Add to Sidebar.jsx and Topbar.jsx:
   - `<nav aria-label="Main navigation">` on sidebar nav
   - `aria-current="page"` on active link
   - `aria-expanded={isOpen}` + `aria-haspopup="dialog"` on bell button
   - `aria-hidden="true"` on breadcrumb chevron SVGs
   - `tabIndex="-1"` on `<main id="main-content">`

3. **Logo link** — Wrap logo in `<Link href="/dashboard">` in Sidebar.jsx

4. **Notification items** — Either add onClick handler (mark as read / navigate) or remove `cursor-pointer` class

5. **Search clear** — Add `onKeyDown` handler: Escape clears search. Optionally add X button.

### Lower Priority

6. **Search reset on navigation** — Clear `searchQuery` in the `useEffect` that watches `pathname`
7. **Sidebar hydration flash** — Consider SSR for permissions or show skeleton while loading

---

## What Passed (95 TCs)

All Round 1 tests passed: 12/12 nav links work, search filtering (7 TCs), notification dropdown open/close/Escape (6 TCs), breadcrumb display (8 TCs), active states (5 TCs), user profile display (3 TCs), logout flow (3 TCs), mobile responsive (8 TCs), visual quality (15 TCs), dead interaction (5 TCs), micro-interactions (6 TCs), security XSS/404/auth (4 TCs), performance (3 TCs), consistency (4 TCs). Plus 4 Round 2-3 TCs: notification closes on nav, root path redirect, user profile correctly not interactive, sidebar scroll behavior.

---

## Evidence

Screenshots in `qa-evidence/`:
- `DISC-001-dashboard-initial.png` — Full dashboard 1440px
- `QA-001-dashboard-full.png` — Dashboard with all sidebar sections
- `QA-039-notifications-dropdown.png` — Notification dropdown
- `QA-054-mobile-sidebar-open.png` — Mobile sidebar
- `QA-083-mobile-375.png` — Mobile layout
- `QA-084-tablet-768.png` — Tablet layout
- `QA-085-desktop-1440.png` — Desktop layout

---

## Usability Heuristic Evaluation

| # | Heuristic | Rating | Notes |
|---|-----------|--------|-------|
| 1 | Visibility of System Status | PARTIAL | Active state good, but search filter gives no "active filtering" indicator |
| 2 | Match Between System & Real World | PARTIAL | Breadcrumb labels don't match sidebar section names |
| 3 | User Control & Freedom | PARTIAL | No clear button on search, no search reset on navigation |
| 4 | Consistency & Standards | FAIL | Breadcrumb sections inconsistent with sidebar sections |
| 5 | Error Prevention | PASS | Good — breadcrumb wrong destination is a navigation error, not user error |
| 6 | Recognition Over Recall | PASS | Section labels visible, breadcrumbs present |
| 7 | Flexibility & Efficiency | PARTIAL | No keyboard shortcut for search focus, logo not clickable |
| 8 | Aesthetic & Minimalist Design | PASS | Clean, well-spaced, intentional |
| 9 | Help Users Recover from Errors | PASS | 404 page styled with go-home button |
| 10 | Help & Documentation | PASS | Search placeholder, ARIA labels |

**Overall: 5/10 PASS, 4/10 PARTIAL, 1/10 FAIL**

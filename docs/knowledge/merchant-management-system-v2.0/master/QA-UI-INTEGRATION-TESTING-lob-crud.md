# QA UI/Integration Testing Report: LOB CRUD

**Date:** 2026-03-01
**Plan:** 2026-02-28-lob-filters-crud-wiring
**Repo:** merchant-management-system-v2.0 (Frontend)
**Branch:** master
**Platform:** Web — `http://localhost:3000/lob`
**Backend:** merchant-management-system (Laravel 11) at `http://merchant-management-system.test/api/v1`
**API Version Header:** `X-API-Version: 1.1.0` (sent automatically by `src/lib/api.js`)

**Test Results Summary (automated):**
- 24/24 component tests passed (Vitest)
- 13/14 browser E2E actions passed (real JWT auth, 1440x900)
- All API calls HTTP 200, zero console errors

---

## Pre-Test Requirements

### Environment Setup

| Requirement | Detail | Verified |
|-------------|--------|---------|
| Backend running | Laravel Herd: `http://merchant-management-system.test` responds with JSON | [ ] |
| Frontend running | `npm run dev` in `merchant-v2-test/` — app live at `http://localhost:3000` | [ ] |
| Logged in as admin | Navigate to `http://localhost:3000/login` and authenticate with a Super Admin account | [ ] |
| LOB data seeded | At least 3 LOB categories in the database (to test edit/delete without emptying the list) | [ ] |
| Browser DevTools ready | Open Network tab and Console tab — watch for errors during testing | [ ] |

### Minimum Database State

Before testing, confirm the backend database contains:

| Data | Minimum | Purpose |
|------|---------|---------|
| Admin user | 1 with Super Admin role | All CRUD permissions |
| LOB categories (active) | 3 | Test edit and delete without depleting list |
| LOB category (inactive) | 1 | Test toggle to active |
| Subcategories on any LOB | 2 on one LOB | Verify detail panel subcategory list |

### Deployment Checklist

Confirm these files are present at the correct paths before beginning:

| File | Purpose |
|------|---------|
| `src/app/lob/page.jsx` | Main LOB page with LOBFormSheet, delete Modal, and API-connected Toggle |
| `src/components/ui/Sheet.jsx` | Slide-over sheet component used by LOBFormSheet |
| `src/components/ui/Modal.jsx` | Confirmation modal used for delete |
| `src/components/ui/Toggle.jsx` | Toggle switch used for status on each row |
| `src/components/ui/FormField.jsx` | Form field wrapper with label |
| `src/components/ui/Input.jsx` | TextInput, Textarea, Select components |
| `src/hooks/useList.js` | SWR-based list hook with search param support |
| `src/lib/api.js` | Axios instance with Bearer token interceptor and X-API-Version header |
| `src/lib/endpoints.js` | Endpoint map — verify `lob.list = '/admin/line-of-business'` and `lob.detail = (id) => '/admin/line-of-business/' + id` |

### What Changed vs What Stayed the Same

| Area | Changed | Stayed the Same |
|------|---------|-----------------|
| "Add Category" button | Now opens LOBFormSheet (was non-functional) | Button placement, style, label |
| Pencil (edit) icon on each row | Now opens LOBFormSheet in edit mode (was non-functional) | Icon style, button position |
| Trash (delete) icon on each row | Now opens delete confirmation Modal (was non-functional) | Icon style, button position |
| Toggle on each row | Now calls `PUT /admin/line-of-business/{id}` (was visual-only) | Toggle visual appearance |
| "Edit Category" button in sidebar | Now opens LOBFormSheet in edit mode (was non-functional) | Button placement in sidebar |
| Trash icon in sidebar | Now opens delete confirmation Modal (was non-functional) | Icon placement in sidebar |
| Page layout | No change | KPI strip, two-column grid, sidebar panel |
| Search input | No change | Placeholder, debounced behavior |
| Category list rows | No change to visual layout | Row structure, emoji, name, description |
| Detail panel (sidebar) | No change | Statistics, Configuration, Feature Toggles sections |
| Subcategory display | No change | Indented list under active category |
| Export button | No change (not wired to API) | Position, label |

---

## Flow A: View LOB List

**Page:** `http://localhost:3000/lob`
**Breadcrumb:** Configuration > Line of Business

### A1: Initial Page Load

**What to look for:** KPI strip populated from API, category list rendered, search input visible, action buttons present.

| # | Step | Expected | Pass | Fail |
|---|------|----------|------|------|
| A1.1 | Navigate to `http://localhost:3000/lob` | Page loads without redirect to `/login`. URL stays `/lob`. | [ ] | [ ] |
| A1.2 | Check page heading | "Line of Business" (h1 or equivalent) and subtitle "Configure business categories and classifications" are visible | [ ] | [ ] |
| A1.3 | Check breadcrumb | Shows "Configuration / Line of Business" | [ ] | [ ] |
| A1.4 | Check KPI strip | Three cards visible: "Total Categories", "Subcategories", "Uncategorized Merchants" | [ ] | [ ] |
| A1.5 | Check KPI values | Values are numbers from the API, not "—" or 0 (assuming database has data) | [ ] | [ ] |
| A1.6 | Check "Uncategorized Merchants" KPI | If value > 0, card text is amber/warning colored; if 0, normal neutral color | [ ] | [ ] |
| A1.7 | Check category list | A two-column layout appears: category list on left (~1fr), detail panel on right (~380px) | [ ] | [ ] |
| A1.8 | Check "Business Categories" header | Section header visible above the category list with search input on the right | [ ] | [ ] |
| A1.9 | Check search input placeholder | Input shows "Search categories..." placeholder | [ ] | [ ] |
| A1.10 | Check action buttons | "Export" button (with download icon) and "Add Category" button (purple, with plus icon) in page header | [ ] | [ ] |
| A1.11 | Check category rows | Each row shows: emoji in colored square, category name, description (truncated), merchant count, toggle switch, pencil icon, trash icon | [ ] | [ ] |
| A1.12 | Check default active category | First category row is highlighted (light action color bg). Sidebar detail panel shows statistics for the first category. | [ ] | [ ] |
| A1.13 | Check sidebar panel | Right panel shows: gradient header with emoji + name + description, Statistics section, and Edit Category / trash buttons at bottom | [ ] | [ ] |
| A1.14 | Check network tab | One API call to `GET /admin/line-of-business` returns 200. No console errors. | [ ] | [ ] |

**Pass Criteria:** All 14 items checked as Pass.
**Fail Criteria:** Any redirect to login, any console error, any KPI showing "—" when data exists.

---

### A2: Click Category Row (Detail Panel)

| # | Step | Expected | Pass | Fail |
|---|------|----------|------|------|
| A2.1 | Click the second category row (not the default) | Row background changes to action-light color. Sidebar updates to show the clicked category's data. | [ ] | [ ] |
| A2.2 | Verify sidebar header updates | Gradient header shows the clicked category's emoji, name, and description | [ ] | [ ] |
| A2.3 | Verify sidebar statistics | "Active Merchants" shows this category's merchant count | [ ] | [ ] |
| A2.4 | Click a category that has subcategories | Below the row, a sub-list expands showing subcategory names with dot indicators and merchant counts | [ ] | [ ] |
| A2.5 | Click a category with no subcategories | No sub-list appears below the row | [ ] | [ ] |
| A2.6 | Verify active subcategory dots | Active subcategories show a filled dot (action color); inactive show a neutral dot | [ ] | [ ] |

---

## Flow B: Create Category

**Trigger:** "Add Category" button (top right of page)
**API Call:** `POST /admin/line-of-business`

### B1: Open the Create Sheet

| # | Step | Expected | Pass | Fail |
|---|------|----------|------|------|
| B1.1 | Click "Add Category" button | A sheet/drawer slides in from the right side of the screen | [ ] | [ ] |
| B1.2 | Verify sheet title | Sheet header shows "Add Category" | [ ] | [ ] |
| B1.3 | Verify sheet description | Below the title: "Create a new business category" | [ ] | [ ] |
| B1.4 | Verify form fields present | Form contains: Category Name (text input), Description (textarea), Remarks (textarea), Status (select/dropdown) | [ ] | [ ] |
| B1.5 | Verify Category Name placeholder | Input shows "e.g. Food & Beverage" | [ ] | [ ] |
| B1.6 | Verify Description placeholder | Textarea shows "Brief description of this category" | [ ] | [ ] |
| B1.7 | Verify Remarks placeholder | Textarea shows "Internal notes" | [ ] | [ ] |
| B1.8 | Verify Status default | Dropdown defaults to "Active" (first option selected) | [ ] | [ ] |
| B1.9 | Verify Status options | Dropdown has exactly two options: "Active" and "Inactive" | [ ] | [ ] |
| B1.10 | Verify footer buttons | "Cancel" (outline style) and "Create" (primary style) in the sheet footer | [ ] | [ ] |

### B2: Create Sheet — Validation

| # | Step | Expected | Pass | Fail |
|---|------|----------|------|------|
| B2.1 | Click "Create" without filling any field | Form does not submit. Browser HTML5 validation highlights the Category Name input as required. No API call made. | [ ] | [ ] |
| B2.2 | Clear Category Name (if pre-filled), click "Create" | Same HTML5 validation prevents submission | [ ] | [ ] |

### B3: Create Sheet — Happy Path

| # | Step | Expected | Pass | Fail |
|---|------|----------|------|------|
| B3.1 | Type "QA Test Category" in Category Name | Input accepts text | [ ] | [ ] |
| B3.2 | Type "A test category for QA" in Description | Textarea accepts text | [ ] | [ ] |
| B3.3 | Type "QA testing notes" in Remarks | Textarea accepts text | [ ] | [ ] |
| B3.4 | Leave Status as "Active" | Dropdown shows "Active" | [ ] | [ ] |
| B3.5 | Click "Create" | Button text changes to "Saving..." (disabled during request). Sheet closes after API response. | [ ] | [ ] |
| B3.6 | Verify category list refreshes | Category list reloads via SWR. "QA Test Category" appears in the list. | [ ] | [ ] |
| B3.7 | Check network tab | One `POST /admin/line-of-business` call with 201 response. One subsequent `GET /admin/line-of-business` call (SWR revalidation). | [ ] | [ ] |
| B3.8 | Verify no console errors | No red errors in console | [ ] | [ ] |

### B4: Create Sheet — Cancel Flow

| # | Step | Expected | Pass | Fail |
|---|------|----------|------|------|
| B4.1 | Click "Add Category" again | Sheet slides in with empty form | [ ] | [ ] |
| B4.2 | Fill Category Name with some text | Field accepts text | [ ] | [ ] |
| B4.3 | Click "Cancel" button | Sheet closes without submitting. Category list unchanged. No API call made. | [ ] | [ ] |

**Pass Criteria for Flow B:** New category appears in list after submit; sheet closes on success; cancel does not trigger API call.
**Fail Criteria:** Sheet fails to open, "Create" button unresponsive, new category missing from list, console errors on submit.

---

## Flow C: Edit Category

**Trigger 1:** Pencil icon on a category row
**Trigger 2:** "Edit Category" button at the bottom of the sidebar detail panel
**API Call:** `PUT /admin/line-of-business/{id}`

### C1: Open Edit Sheet via Row Pencil Icon

| # | Step | Expected | Pass | Fail |
|---|------|----------|------|------|
| C1.1 | Click the pencil icon on the first category row | Sheet slides in from the right | [ ] | [ ] |
| C1.2 | Verify sheet title | Shows "Edit Category" (not "Add Category") | [ ] | [ ] |
| C1.3 | Verify sheet description | Shows "Editing: {category name}" | [ ] | [ ] |
| C1.4 | Verify Category Name pre-filled | Input shows the current category name | [ ] | [ ] |
| C1.5 | Verify Description pre-filled | Textarea shows the current description | [ ] | [ ] |
| C1.6 | Verify Remarks pre-filled | Textarea shows the current remarks (may be empty) | [ ] | [ ] |
| C1.7 | Verify Status pre-selected | Dropdown shows the current status ("Active" or "Inactive") | [ ] | [ ] |
| C1.8 | Verify footer buttons | "Cancel" and "Save Changes" (not "Create") | [ ] | [ ] |

### C2: Open Edit Sheet via Sidebar Button

| # | Step | Expected | Pass | Fail |
|---|------|----------|------|------|
| C2.1 | Click "Edit Category" button at bottom of the sidebar detail panel | Same edit sheet opens. Title is "Edit Category". | [ ] | [ ] |
| C2.2 | Verify pre-fill matches sidebar category | Form is pre-filled with the currently active (highlighted) category's data | [ ] | [ ] |

### C3: Edit — Happy Path

| # | Step | Expected | Pass | Fail |
|---|------|----------|------|------|
| C3.1 | Clear Category Name, type "QA Test Category (Edited)" | Input updates | [ ] | [ ] |
| C3.2 | Update Description textarea | Textarea updates | [ ] | [ ] |
| C3.3 | Click "Save Changes" | Button shows "Saving...", sheet closes on success | [ ] | [ ] |
| C3.4 | Verify list refreshes | Category list reloads. Row shows "QA Test Category (Edited)" as the name. | [ ] | [ ] |
| C3.5 | Check network tab | One `PUT /admin/line-of-business/{id}` call with 200 response | [ ] | [ ] |

### C4: Edit Different Items Sequentially

| # | Step | Expected | Pass | Fail |
|---|------|----------|------|------|
| C4.1 | Click pencil on Category A | Sheet opens pre-filled with Category A's data | [ ] | [ ] |
| C4.2 | Close sheet (Cancel) without saving | Sheet closes | [ ] | [ ] |
| C4.3 | Click pencil on Category B | Sheet opens pre-filled with Category B's data (NOT Category A's stale values) | [ ] | [ ] |

**Note:** The form uses `defaultValue` (uncontrolled inputs). The `LOBFormSheet` component receives `item` as a prop. When the sheet re-opens with a different `item`, the `defaultValue` changes. Since these are uncontrolled inputs, React may not re-render the value if the input DOM element persists. Verify Category B's data actually appears and is not Category A's.

**Pass Criteria for Flow C:** Edit sheet opens for the correct category, pre-filled values match the selected category, save triggers PUT and refreshes list.
**Fail Criteria:** Sheet shows stale data from previous edit, Save changes nothing in the list, pencil icon click opens wrong item's data.

---

## Flow D: Delete Category

**Trigger 1:** Trash icon on a category row
**Trigger 2:** Trash icon in the sidebar detail panel
**API Call:** `DELETE /admin/line-of-business/{id}`

### D1: Open Delete Modal via Row Trash Icon

| # | Step | Expected | Pass | Fail |
|---|------|----------|------|------|
| D1.1 | Click the trash icon on a category row | A confirmation modal appears centered on screen with a dark overlay | [ ] | [ ] |
| D1.2 | Verify modal title | Shows "Delete {category name}?" | [ ] | [ ] |
| D1.3 | Verify modal message | "Are you sure you want to delete **{category name}**? This will soft-delete the category. It can be restored later." | [ ] | [ ] |
| D1.4 | Verify modal icon | Red trash/delete icon in the modal header | [ ] | [ ] |
| D1.5 | Verify modal buttons | Cancel button (neutral/outline) and a red delete/confirm button visible | [ ] | [ ] |

### D2: Cancel the Delete

| # | Step | Expected | Pass | Fail |
|---|------|----------|------|------|
| D2.1 | Click "Cancel" inside the modal | Modal closes. Category remains in the list. No API call made. | [ ] | [ ] |
| D2.2 | Click the dark backdrop outside the modal | Modal closes. Category remains in the list. No API call made. | [ ] | [ ] |

### D3: Confirm the Delete

| # | Step | Expected | Pass | Fail |
|---|------|----------|------|------|
| D3.1 | Click trash icon on a category that is NOT the last one in the list | Modal appears | [ ] | [ ] |
| D3.2 | Click the red confirm/delete button | Button shows loading indicator. Modal closes on API success. Category list refreshes. | [ ] | [ ] |
| D3.3 | Verify category removed from list | The deleted category name no longer appears in the category rows | [ ] | [ ] |
| D3.4 | Check network tab | One `DELETE /admin/line-of-business/{id}` call with 200 response. One subsequent GET call (SWR revalidation). | [ ] | [ ] |
| D3.5 | Verify no console errors | No red errors in console | [ ] | [ ] |

### D4: Delete the Currently Selected (Active) Category

| # | Step | Expected | Pass | Fail |
|---|------|----------|------|------|
| D4.1 | Click on a category to make it active (highlighted, sidebar shows its data) | Row is highlighted, sidebar shows data | [ ] | [ ] |
| D4.2 | Click the trash icon in the sidebar detail panel | Same delete modal appears | [ ] | [ ] |
| D4.3 | Click confirm delete | Modal closes. List refreshes. Deleted category gone. | [ ] | [ ] |
| D4.4 | Verify sidebar behavior after deleting selected category | Sidebar either clears (no active category) OR auto-selects the new first category. Should not show data for the deleted category. | [ ] | [ ] |

**Known Issue:** The Modal's red action button label may show "Delete Merchant" instead of "Delete Category" — this is a cosmetic issue from the shared Modal component and does not affect the delete functionality.

**Pass Criteria for Flow D:** Delete modal appears for the correct category, cancel leaves data intact, confirm removes category from list and calls DELETE endpoint.
**Fail Criteria:** Modal does not appear, confirm button has no `onClick` handler (no API call fired), category still appears in list after confirm.

---

## Flow E: Toggle Status

**Trigger:** Toggle switch on each category row
**API Call:** `PUT /admin/line-of-business/{id}` with `{ name, description, remarks, status }`

### E1: Toggle Active to Inactive

| # | Step | Expected | Pass | Fail |
|---|------|----------|------|------|
| E1.1 | Identify a category with status "active" (toggle visually ON/green) | Toggle is in ON position | [ ] | [ ] |
| E1.2 | Click the toggle | Toggle switches to OFF position visually | [ ] | [ ] |
| E1.3 | Verify API call | Network tab shows `PUT /admin/line-of-business/{id}` with body `{ "name": "...", "description": "...", "remarks": "...", "status": "inactive" }` | [ ] | [ ] |
| E1.4 | Verify list refreshes | SWR revalidates. Category row remains in list. | [ ] | [ ] |
| E1.5 | Verify toggle click does NOT open sidebar | Clicking the toggle does not change the selected/active category in the sidebar (stopPropagation is used) | [ ] | [ ] |
| E1.6 | Check network tab | One PUT call with 200 response | [ ] | [ ] |

### E2: Toggle Inactive to Active

| # | Step | Expected | Pass | Fail |
|---|------|----------|------|------|
| E2.1 | Identify a category with status "inactive" (toggle visually OFF) | Toggle is in OFF position | [ ] | [ ] |
| E2.2 | Click the toggle | Toggle switches to ON position visually | [ ] | [ ] |
| E2.3 | Verify API call | PUT body includes `"status": "active"` | [ ] | [ ] |
| E2.4 | Verify list refreshes | SWR revalidates | [ ] | [ ] |

### E3: Toggle Stability

| # | Step | Expected | Pass | Fail |
|---|------|----------|------|------|
| E3.1 | Click the same toggle twice rapidly | Second click fires only after the first completes. No race condition. Toggle ends in the correct state. | [ ] | [ ] |
| E3.2 | Toggle a category with missing/undefined `name` or `description` | Toggle still sends the PUT. If `name` is missing, the backend returns 422 (verify this edge case does not crash the UI). | [ ] | [ ] |

**Pass Criteria for Flow E:** Toggle changes visual state and fires PUT to API; row click handler is not triggered.
**Fail Criteria:** Toggle fires no API call (visual-only), toggle opens sidebar detail panel, toggle crashes the page.

---

## Flow F: Search and Filter

**Trigger:** Text input in the "Business Categories" section header
**API Call:** `GET /admin/line-of-business?search={term}` (debounced via SWR key change)

### F1: Search Categories

| # | Step | Expected | Pass | Fail |
|---|------|----------|------|------|
| F1.1 | Click the search input (placeholder "Search categories...") | Input receives focus | [ ] | [ ] |
| F1.2 | Type the first 2 characters of an existing category name | Input updates, no immediate API call yet (no explicit debounce in current implementation — watch network tab) | [ ] | [ ] |
| F1.3 | Type a complete existing category name (e.g., "Food") | Category list filters to show only matching categories | [ ] | [ ] |
| F1.4 | Verify network tab | A `GET /admin/line-of-business?search=Food` call fires. Response contains only matching records. | [ ] | [ ] |
| F1.5 | Type a name that matches no category | Category list shows "No categories found" empty state | [ ] | [ ] |
| F1.6 | Clear the search input (delete all text) | Category list reloads all categories. `GET /admin/line-of-business` fires without `search` param. | [ ] | [ ] |
| F1.7 | Search is case-insensitive | Typing "food" (lowercase) returns same results as "Food" | [ ] | [ ] |

### F2: Search Interaction with Detail Panel

| # | Step | Expected | Pass | Fail |
|---|------|----------|------|------|
| F2.1 | Select a category (click row to activate sidebar) | Sidebar shows selected category | [ ] | [ ] |
| F2.2 | Search and filter the list | Sidebar panel updates to show the first result (or stays on selected if still visible) | [ ] | [ ] |
| F2.3 | Clear search | Full list returns; sidebar shows first category | [ ] | [ ] |

**Pass Criteria for Flow F:** Search sends the correct query parameter to the API; results filter correctly; clearing restores full list.
**Fail Criteria:** Search input is non-functional (no API call fires), list does not filter, empty state not shown for no results.

---

## Integration Checks

These tests verify the frontend correctly consumes the backend response format.

### I1: JSON:API Response Parsing

| # | Check | Expected | Pass | Fail |
|---|-------|----------|------|------|
| I1.1 | KPI "Total Categories" shows correct number | Value matches `meta.total` from `GET /admin/line-of-business` response | [ ] | [ ] |
| I1.2 | KPI "Subcategories" shows correct number | Value from `meta.statistics.total_subcategories` (if available) OR fallback sum from category objects | [ ] | [ ] |
| I1.3 | KPI "Uncategorized Merchants" shows correct number | Value from `meta.statistics.uncategorized_merchants` (if available) OR "—" | [ ] | [ ] |
| I1.4 | Category merchant count per row | `cat.merchants_count ?? cat.merchants ?? 0` — shows number, not "—" | [ ] | [ ] |
| I1.5 | Toggle state matches stored status | Confirms `cat.status === 'active'` comparison works with backend returning `"Active"` (capitalized) — or the SWR cache stores the raw API value | [ ] | [ ] |

### I2: Status Casing (Critical Integration Check)

The `LineOfBusiness` model's `getStatusAttribute` returns status capitalized (`"Active"`, `"Inactive"`). The frontend toggle check is:

```javascript
const isEnabled = cat.status === 'active' || cat.is_enabled || cat.enabled
```

If the backend returns `"Active"` (capitalized), this comparison fails. Check whether:
- The JSON:API resource returns the raw model value or the accessor value
- The frontend shows the correct toggle ON/OFF state after page load

| # | Check | Expected | Pass | Fail |
|---|-------|----------|------|------|
| I2.1 | Active categories show toggle in ON position on page load | Toggles are visually ON for active categories | [ ] | [ ] |
| I2.2 | Inactive categories show toggle in OFF position on page load | Toggles are visually OFF for inactive categories | [ ] | [ ] |
| I2.3 | After toggling to inactive, toggle stays OFF after SWR refresh | Toggle does not flicker back to ON after the list refreshes | [ ] | [ ] |

### I3: Form Data Serialization

The LOBFormSheet uses native `FormData` to collect form values:

```javascript
const formData = new FormData(e.target)
const data = Object.fromEntries(formData.entries())
```

| # | Check | Expected | Pass | Fail |
|---|-------|----------|------|------|
| I3.1 | Create form sends correct JSON body | Network tab shows POST body with `name`, `description`, `remarks`, `status` fields | [ ] | [ ] |
| I3.2 | Edit form sends `name` as required field | PUT body always includes `name` (backend requires it) | [ ] | [ ] |
| I3.3 | Empty optional fields are sent as empty strings | `description: ""` and `remarks: ""` present in body when fields are left empty | [ ] | [ ] |
| I3.4 | `Content-Type: application/json` header is sent | Network tab shows correct content type | [ ] | [ ] |
| I3.5 | `X-API-Version: 1.1.0` header is sent | Network tab shows version header on every API call | [ ] | [ ] |

---

## Responsive Design Check

### Desktop (1440x900)

| # | Check | Expected | Pass | Fail |
|---|-------|----------|------|------|
| R1.1 | LOB page layout at 1440x900 | KPI strip shows 3 cards in a row (`grid-cols-3`). Two-column layout: category list left, sidebar right. | [ ] | [ ] |
| R1.2 | Sheet slides in without obscuring list | Slide-over covers the right portion of the screen; category list is still partially visible | [ ] | [ ] |
| R1.3 | Sidebar detail panel is sticky | Sidebar stays in view when scrolling the category list | [ ] | [ ] |

### Tablet (768x1024)

| # | Check | Expected | Pass | Fail |
|---|-------|----------|------|------|
| R2.1 | LOB page at 768x1024 | Page remains usable. KPI strip may stack or remain in a row. Category list readable. | [ ] | [ ] |
| R2.2 | Sidebar at tablet width | Sidebar may be hidden or stacked below the category list at 768px | [ ] | [ ] |
| R2.3 | Sheet at tablet width | Sheet still slides in and form fields are readable | [ ] | [ ] |

---

## Error State Tests

These tests verify graceful failure behavior when the backend is unavailable.

| # | Scenario | Expected Behavior | Pass | Fail |
|---|----------|-------------------|------|------|
| ES1 | Backend offline — load `/lob` | Page renders with KPI values as "—" or 0. Category list shows "No categories found" empty state. No full-page crash. | [ ] | [ ] |
| ES2 | Backend offline — submit Create form | "Create" button shows "Saving..." then reverts. Sheet stays open. No user-facing error message (silent catch). | [ ] | [ ] |
| ES3 | Backend offline — click confirm delete | Delete button shows loading then stops. Modal may close or stay open. Category still in list on next load. | [ ] | [ ] |
| ES4 | Backend offline — click toggle | Toggle switches visually, PUT fires and fails silently. On next list refresh (if SWR retries), toggle may revert. | [ ] | [ ] |
| ES5 | 401 returned (token expired) | Frontend interceptor attempts refresh. If refresh fails, user is redirected to `/login`. | [ ] | [ ] |
| ES6 | 403 returned (missing permission) | CRUD operations fail silently. Sheet closes but list does not refresh with new data. | [ ] | [ ] |

---

## Regression Tests (Existing Functionality — Must Not Break)

These features were not modified. Verify they still work after deployment.

| # | Feature | Test Step | Expected | Pass | Fail |
|---|---------|-----------|----------|------|------|
| REG1 | Page header | Navigate to `/lob` | "Line of Business" title and "Configure business categories and classifications" subtitle visible | [ ] | [ ] |
| REG2 | Breadcrumb | Check top of page | "Configuration / Line of Business" breadcrumb renders | [ ] | [ ] |
| REG3 | Export button | Click "Export" | Button is present and clickable (note: not wired to API; verify no crash or redirect) | [ ] | [ ] |
| REG4 | Category row — emoji | View any category row | Emoji character visible in colored square container | [ ] | [ ] |
| REG5 | Category row — description truncation | View a category with a long description | Description truncates with ellipsis at 260px max-width | [ ] | [ ] |
| REG6 | Merchant count display | View any category row | Shows "{count} merchants" text (e.g., "45 merchants") | [ ] | [ ] |
| REG7 | Active category highlight | Click a category row | Row background changes to action-light blue; previous row returns to neutral | [ ] | [ ] |
| REG8 | Sidebar — statistics section | Click any category | Statistics section shows: Active Merchants, Avg. Monthly Revenue, YoY Growth, Subcategories, Top Region | [ ] | [ ] |
| REG9 | Sidebar — configuration section | Select a category with configuration data | Tax Rate, Commission Rate, Sort Priority shown in monospace code style | [ ] | [ ] |
| REG10 | Sidebar — feature toggles | Select a category with feature_toggles | Toggle list renders with label and toggle switch for each feature | [ ] | [ ] |
| REG11 | Subcategory expand | Click a category that has subcategories | Sub-items expand below the row with dot indicators, names, and merchant counts | [ ] | [ ] |
| REG12 | Subcategory collapse | Click a different category | Sub-items collapse for the previously selected category | [ ] | [ ] |
| REG13 | Empty state | Search for a non-existent name | "No categories found" message shown. No category list or sidebar rendered. | [ ] | [ ] |
| REG14 | SWR cache on navigate away | Navigate to `/dashboard`, return to `/lob` | Page loads quickly from SWR cache. List not blank on return. | [ ] | [ ] |

---

## Pass/Fail Criteria Summary

| Severity | Criteria | Blocking? |
|----------|----------|-----------|
| Critical | Create/Edit/Delete/Toggle fires no API call | Yes — must fix before UAT |
| Critical | Any redirect to login during test (auth broken) | Yes |
| Critical | Console errors on page load or CRUD operations | Yes |
| Critical | Toggle state incorrect after page load (status casing issue) | Yes |
| High | Sheet opens with stale data from previous edit | Yes — data integrity risk |
| High | Delete confirm fires no API call (UI wired but handler missing) | Yes |
| High | Category list does not refresh after CRUD | Yes |
| Medium | Sidebar does not clear after deleting selected category | No — cosmetic |
| Medium | "Delete Merchant" label on delete confirm button | No — cosmetic only |
| Low | Export button is non-functional | No — not in scope |
| Low | Responsive layout at 768px has minor overflow | No — acceptable |

---

## Deployment Checklist

Before signing off on deployment to UAT:

- [ ] All Flow A steps (A1.1–A2.6) passed
- [ ] All Flow B steps (B1.1–B4.3) passed — Create category works end-to-end
- [ ] All Flow C steps (C1.1–C4.3) passed — Edit category works end-to-end, no stale form data
- [ ] All Flow D steps (D1.1–D4.4) passed — Delete works and sidebar clears correctly
- [ ] All Flow E steps (E1.1–E3.2) passed — Toggle fires PUT with full object
- [ ] All Flow F steps (F1.1–F2.3) passed — Search filters the list
- [ ] Integration checks I2.1–I2.3 passed (status casing verified)
- [ ] Integration checks I3.1–I3.5 passed (correct headers and body)
- [ ] At least R1.1–R1.3 passed (desktop 1440x900)
- [ ] At least R2.1 passed (tablet 768x1024 usable)
- [ ] All REG1–REG14 regression checks passed
- [ ] Zero console errors during any test flow
- [ ] All network calls return 200 (or 201 for POST)
- [ ] `X-API-Version: 1.1.0` header confirmed in network tab
- [ ] No backend changes required (all endpoints pre-existed — confirmed by 0 backend file changes)

---

## Known Issues Carried Forward

The following issues are documented and accepted for this release:

| ID | Issue | Severity | Status |
|----|-------|----------|--------|
| KI-1 | Delete confirm Modal button shows "Delete Merchant" label instead of "Delete Category" | Low / Cosmetic | Accepted — shared Modal component |
| KI-2 | Silent error handling on all CRUD operations (empty `catch {}`) — no user-facing error messages on failure | Medium | Accepted — logged for future improvement |
| KI-3 | `defaultValue` on uncontrolled form inputs may show stale data when sheet re-opens for different item | High | Must verify in Flow C4 — if fails, this becomes a blocker |
| KI-4 | `status` returned from backend is capitalized (`"Active"`) but frontend compares lowercase (`=== 'active'`) | High | Must verify in Integration I2 — if toggle state is wrong, this is a blocker |
| KI-5 | The `destroy` controller method does not specifically catch `ModelNotFoundException` — non-existent ID may return 500 instead of 404 | Medium | Accepted — API error, not a UI crash |

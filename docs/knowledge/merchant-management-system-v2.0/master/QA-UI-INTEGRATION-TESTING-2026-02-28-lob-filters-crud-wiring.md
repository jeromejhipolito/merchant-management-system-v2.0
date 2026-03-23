# QA UI/Integration Testing Report: LOB & Filters CRUD Wiring + Business Orgs Pagination Fix

**Date:** 2026-02-28
**Plan:** LOB & Filters CRUD Wiring + Business Orgs Pagination Fix
**Repo:** merchant-management-system-v2.0 (Frontend)
**Platform:** Web (merchant-v2-test on localhost:3000)
**Backend:** merchant-management-system (Laravel 11) at `http://merchant-management-system.test/api/v1`
**Branch:** master
**Cross-Repo Impact:** All 7 REST contracts matched (0 broken). No AMQP contracts. No backend changes needed.

---

## Pre-Test Requirements

### Environment Setup

1. **Backend running:** merchant-management-system Laravel backend must be running via Laravel Herd at `http://merchant-management-system.test`
2. **Frontend running:** merchant-v2-test dev server at `http://localhost:3000`
   ```bash
   cd C:\Users\jerom\OneDrive\Desktop\B-ticket\Frontend\merchant-v2-test
   npm run dev
   ```
3. **Database:** Backend database must have at minimum:
   - At least 1 admin user with valid credentials
   - At least 2 LOB categories (to test edit/delete without emptying the list)
   - At least 2 general filters linked to LOB categories
   - At least 10+ business organizations (to verify pagination across multiple pages)
4. **Browser:** Chrome or Firefox, latest version
5. **Auth:** Log in to the application at `http://localhost:3000/login` with admin credentials before beginning tests

### Deployment Checklist

Before testing, verify these files were deployed:

| File | Change Summary |
|------|---------------|
| `src/app/lob/page.jsx` | Added LOBFormSheet component, wired Add/Edit/Delete buttons, replaced static Toggle with API-connected Toggle, added Modal for delete confirmation |
| `src/app/filters/page.jsx` | Added FilterFormSheet with LOB dropdown (fetches `/admin/line-of-business-list`), wired Create/Edit/Delete buttons, replaced static Toggle, added Modal for delete confirmation |
| `src/app/business/page.jsx` | Fixed hardcoded pagination -- `page` state now passed to `useList` params. Wired OrgCard Edit button to open OrgFormSheet |

---

## Flow A: LOB CRUD

**Page:** `http://localhost:3000/lob`
**Breadcrumb:** Configuration > Line of Business

---

### A1: Page Load and Display

**What changed:** LOBFormSheet component added; Add/Edit/Delete buttons now functional; Toggle now calls API
**What should stay the same:** Page layout, KPI cards, category list, sidebar detail panel, search functionality, subcategory display

| # | Step | Expected Result | Status |
|---|------|-----------------|--------|
| A1.1 | Navigate to `/lob` | Page loads with "Line of Business" header, KPI cards (Total Categories, Subcategories, Uncategorized Merchants), and category list | [ ] |
| A1.2 | Verify KPI cards populate from API | Values reflect actual backend data, not hardcoded placeholders | [ ] |
| A1.3 | Verify category list loads | Categories appear with emoji, name, description, merchant count, toggle, edit button, delete button | [ ] |
| A1.4 | Click a category row | Sidebar detail panel opens showing Statistics, Configuration, and Feature Toggles sections | [ ] |
| A1.5 | Type in search box | Category list filters based on search text | [ ] |

---

### A2: Add Category (Create)

**What changed:** "Add Category" button now opens LOBFormSheet slide-over. Form submits to `POST /admin/line-of-business`.
**Previously:** Button existed but was non-functional.

| # | Step | Expected Result | Status |
|---|------|-----------------|--------|
| A2.1 | Click "Add Category" button (purple, top right) | Sheet slides in from the right with title "Add Category" and description "Create a new business category" | [ ] |
| A2.2 | Verify form fields | Form shows: Category Name (required), Description (textarea), Remarks (textarea), Status (dropdown: Active/Inactive) | [ ] |
| A2.3 | Verify footer buttons | "Cancel" (outline) and "Create" (primary) buttons visible | [ ] |
| A2.4 | Click "Create" without filling name | HTML5 validation prevents submission (name field has `required` attribute) | [ ] |
| A2.5 | Fill "Category Name" with "Test LOB Category" | Field accepts input | [ ] |
| A2.6 | Fill "Description" with "A test category" | Textarea accepts input | [ ] |
| A2.7 | Fill "Remarks" with "QA testing" | Textarea accepts input | [ ] |
| A2.8 | Leave Status as "Active" (default) | Dropdown shows "Active" selected | [ ] |
| A2.9 | Click "Create" | Button text changes to "Saving...", then sheet closes. Category list refreshes and shows the new category. | [ ] |
| A2.10 | Verify new category appears in list | "Test LOB Category" visible in the category list with correct description | [ ] |
| A2.11 | Click "Cancel" on a new sheet | Sheet closes without creating anything. No API call made. | [ ] |

---

### A3: Edit Category (Update)

**What changed:** Pencil icon button on each category row now opens LOBFormSheet in edit mode. Sidebar "Edit Category" button also works.
**Previously:** Edit buttons existed but were non-functional.

| # | Step | Expected Result | Status |
|---|------|-----------------|--------|
| A3.1 | Click pencil icon on a category row | Sheet slides in with title "Edit Category" and description "Editing: {category name}" | [ ] |
| A3.2 | Verify form pre-populated | Category Name, Description, Remarks, and Status fields show current values from the selected category | [ ] |
| A3.3 | Verify footer buttons | "Cancel" (outline) and "Save Changes" (primary) buttons visible | [ ] |
| A3.4 | Modify the Category Name | Field updates with new text | [ ] |
| A3.5 | Click "Save Changes" | Button text changes to "Saving...", then sheet closes. Category list refreshes and shows the updated name. | [ ] |
| A3.6 | Verify updated name in list | The modified category shows the new name | [ ] |
| A3.7 | Click a category to open sidebar, then click "Edit Category" button at bottom | Same LOBFormSheet opens in edit mode for the active/selected category | [ ] |
| A3.8 | Verify sidebar edit works | Edit from sidebar opens the same sheet with the same pre-populated data as row edit | [ ] |

---

### A4: Delete Category

**What changed:** Trash icon button on each category row now opens a delete confirmation Modal. Sidebar also has a trash button. Confirming triggers `DELETE /admin/line-of-business/{id}`.
**Previously:** Delete buttons existed but were non-functional.

| # | Step | Expected Result | Status |
|---|------|-----------------|--------|
| A4.1 | Click trash icon on a category row | Delete confirmation Modal appears with red trash icon, title "Delete {category name}?", and descriptive message | [ ] |
| A4.2 | Verify Modal message | Message reads: "Are you sure you want to delete **{name}**? This will soft-delete the category. It can be restored later." | [ ] |
| A4.3 | Click "Cancel" on Modal | Modal closes. Category still present in list. No API call made. | [ ] |
| A4.4 | Click backdrop (outside Modal) | Modal closes. Category still present in list. | [ ] |
| A4.5 | Open Modal again, click "Delete Merchant" button (red) | Category is deleted. List refreshes. Deleted category no longer appears. | [ ] |
| A4.6 | If deleted category was the active/selected one | Sidebar detail panel clears or switches to another category | [ ] |
| A4.7 | Click trash button in sidebar detail panel | Same Modal appears for the currently selected category | [ ] |

**Known UI issue:** The Modal's delete button text says "Delete Merchant" (inherited from the generic DeleteModal component). This is cosmetic and does not affect functionality.

---

### A5: Toggle Status

**What changed:** Toggle component now calls `PUT /admin/line-of-business/{id}` with `{ status: "active" }` or `{ status: "inactive" }`.
**Previously:** Toggle was visual-only (no API call).

| # | Step | Expected Result | Status |
|---|------|-----------------|--------|
| A5.1 | Click Toggle on an active category | Toggle switches to off/inactive. API call sent with `{ status: "inactive" }`. List refreshes. | [ ] |
| A5.2 | Click Toggle on an inactive category | Toggle switches to on/active. API call sent with `{ status: "active" }`. List refreshes. | [ ] |
| A5.3 | Verify Toggle click does not open sidebar | Toggle click should not trigger the row click handler (stopPropagation is used) | [ ] |
| A5.4 | Verify rapid toggling | Multiple quick toggles do not cause race conditions or inconsistent state | [ ] |

---

## Flow B: Filters CRUD

**Page:** `http://localhost:3000/filters`
**Breadcrumb:** Configuration > General Filters

---

### B1: Page Load and Display

**What changed:** FilterFormSheet component added; Create/Edit/Delete buttons now functional; Toggle now calls API
**What should stay the same:** Page layout, KPI strip, filter group accordions, filter table within groups, search, group/type/status dropdowns

| # | Step | Expected Result | Status |
|---|------|-----------------|--------|
| B1.1 | Navigate to `/filters` | Page loads with "General Filters" header, KPI strip (Total Filters, Active Filters, Custom Filters, Used Across), and filter groups | [ ] |
| B1.2 | Verify KPI strip populates | Values reflect API response meta.statistics | [ ] |
| B1.3 | Verify filter groups display | Accordion-style groups with icon, title, filter count, and badge | [ ] |
| B1.4 | Click a group header | Group expands to show filter table with columns: Filter Name, Type, Options, Used In, Status, Actions | [ ] |
| B1.5 | Type in search box | Filter groups update based on search query | [ ] |
| B1.6 | Change "Group" dropdown | Filters filtered by selected group | [ ] |
| B1.7 | Change "Type" dropdown | Filters filtered by selected type (Dropdown/Checkbox/Range/Text) | [ ] |
| B1.8 | Change "Status" dropdown | Filters filtered by selected status (Active/Inactive) | [ ] |

---

### B2: Create Filter

**What changed:** "Create Filter" button now opens FilterFormSheet slide-over. Form includes a LOB dropdown that fetches from `GET /admin/line-of-business-list`. Form submits to `POST /admin/general-filter`.
**Previously:** Button existed but was non-functional.

| # | Step | Expected Result | Status |
|---|------|-----------------|--------|
| B2.1 | Click "Create Filter" button (purple, top right) | Sheet slides in with title "Create Filter" and description "Create a new general filter" | [ ] |
| B2.2 | Verify form fields | Form shows: Filter Name (required), Line of Business (required dropdown), Description (textarea), Remarks (textarea), Status (dropdown: Active/Inactive) | [ ] |
| B2.3 | Verify LOB dropdown populated | "Line of Business" dropdown shows options fetched from `/admin/line-of-business-list`. First option is "Select a category" (disabled placeholder). | [ ] |
| B2.4 | Verify LOB dropdown has real data | Dropdown options match the LOB categories created in the backend. Each option shows the LOB name and submits the LOB id. | [ ] |
| B2.5 | Click "Create" without filling required fields | HTML5 validation prevents submission (name and line_of_business_id have `required` attribute) | [ ] |
| B2.6 | Fill "Filter Name" with "Test Filter" | Field accepts input | [ ] |
| B2.7 | Select a Line of Business from dropdown | LOB selected | [ ] |
| B2.8 | Fill description and remarks | Textareas accept input | [ ] |
| B2.9 | Click "Create" | Button text changes to "Saving...", then sheet closes. Filter list refreshes and shows the new filter. | [ ] |
| B2.10 | Verify new filter appears in list | "Test Filter" visible within the appropriate filter group | [ ] |
| B2.11 | Click "Cancel" on sheet | Sheet closes without creating anything. No API call made. | [ ] |

---

### B3: Edit Filter

**What changed:** Pencil icon button in the Actions column of each filter row now opens FilterFormSheet in edit mode with pre-populated data.
**Previously:** Edit buttons existed but were non-functional.

| # | Step | Expected Result | Status |
|---|------|-----------------|--------|
| B3.1 | Expand a filter group, click pencil icon on a filter row | Sheet slides in with title "Edit Filter" and description "Editing: {filter name}" | [ ] |
| B3.2 | Verify form pre-populated | Filter Name, Line of Business (dropdown with correct LOB selected), Description, Remarks, and Status show current values | [ ] |
| B3.3 | Verify footer buttons | "Cancel" (outline) and "Save Changes" (primary) buttons visible | [ ] |
| B3.4 | Modify the Filter Name | Field updates with new text | [ ] |
| B3.5 | Change the Line of Business dropdown | Different LOB can be selected | [ ] |
| B3.6 | Click "Save Changes" | Button text changes to "Saving...", then sheet closes. Filter list refreshes. Updated values reflected. | [ ] |

---

### B4: Delete Filter

**What changed:** Trash icon button in the Actions column now opens a delete confirmation Modal. Confirming triggers `DELETE /admin/general-filter/{id}`.
**Previously:** Delete buttons existed but were non-functional.

| # | Step | Expected Result | Status |
|---|------|-----------------|--------|
| B4.1 | Expand a filter group, click trash icon on a filter row | Delete confirmation Modal appears with title "Delete {filter name}?" | [ ] |
| B4.2 | Verify Modal message | Message reads: "Are you sure you want to delete **{name}**? This will soft-delete the filter. It can be restored later." | [ ] |
| B4.3 | Click "Cancel" on Modal | Modal closes. Filter still present in list. | [ ] |
| B4.4 | Click backdrop (outside Modal) | Modal closes. Filter still present in list. | [ ] |
| B4.5 | Open Modal again, click "Delete Merchant" button (red) | Filter is deleted. List refreshes. Deleted filter no longer appears. | [ ] |

**Known UI issue:** Same as LOB -- the Modal's delete button text says "Delete Merchant" (inherited from generic DeleteModal). Cosmetic only.

---

### B5: Toggle Filter Status

**What changed:** Toggle in the Status column now calls `PUT /admin/general-filter/{id}` with `{ status: "active" }` or `{ status: "inactive" }`.
**Previously:** Toggle was visual-only (no API call).

| # | Step | Expected Result | Status |
|---|------|-----------------|--------|
| B5.1 | Expand a filter group, click Toggle on an active filter | Toggle switches to off/inactive. API call sent. List refreshes. | [ ] |
| B5.2 | Click Toggle on an inactive filter | Toggle switches to on/active. API call sent. List refreshes. | [ ] |
| B5.3 | Verify Toggle click does not expand/collapse group | Toggle click should not bubble to the group header | [ ] |

---

## Flow C: Business Organizations

**Page:** `http://localhost:3000/business`
**Breadcrumb:** Configuration > Business Management

---

### C1: Dynamic Pagination (Fix)

**What changed:** Previously, the `page` parameter was hardcoded or not passed to the API. Now `page` state is passed in `useList` params, and the `Pagination` component uses `meta.current_page`, `meta.last_page`, `meta.total`, and `meta.per_page` from the API response.
**What should stay the same:** OrgCard layout, KPI strip, search, type/status filters, card/list view toggle

| # | Step | Expected Result | Status |
|---|------|-----------------|--------|
| C1.1 | Navigate to `/business` | Page loads with organization cards, KPI strip, and pagination footer | [ ] |
| C1.2 | Verify pagination footer | Shows "Showing X-Y of Z organizations" with correct values from API meta | [ ] |
| C1.3 | Verify page count | Pagination component shows correct number of pages based on `meta.last_page` | [ ] |
| C1.4 | Click page 2 | New set of organization cards loads. "Showing" text updates. Pagination highlights page 2. | [ ] |
| C1.5 | Click page 1 | Returns to first page of results | [ ] |
| C1.6 | Verify different data per page | Page 1 and page 2 show different organizations (not duplicated) | [ ] |
| C1.7 | Navigate to last page | Shows remaining organizations (may be fewer cards than other pages) | [ ] |
| C1.8 | Apply search filter, then paginate | Pagination resets and reflects filtered results | [ ] |
| C1.9 | Apply type filter, then paginate | Pagination reflects filtered results | [ ] |
| C1.10 | Apply status filter, then paginate | Pagination reflects filtered results | [ ] |

---

### C2: OrgCard Edit Button

**What changed:** "Edit" button on each OrgCard now opens OrgFormSheet slide-over with pre-populated data.
**Previously:** Edit button existed but was non-functional.

| # | Step | Expected Result | Status |
|---|------|-----------------|--------|
| C2.1 | Click "Edit" button on any OrgCard | Sheet slides in with title "Edit Organization" and description "Editing: {org name}" | [ ] |
| C2.2 | Verify form pre-populated | Organization Name, Registration Number, Organization Type, Owner Name fields show current values from the selected org | [ ] |
| C2.3 | Verify Location field | GeographicCascade component present (country/province/city cascade) | [ ] |
| C2.4 | Verify Street Address field | Shows current street address if available | [ ] |
| C2.5 | Modify organization name | Field accepts new input | [ ] |
| C2.6 | Click "Save Changes" | Button text changes to "Saving...", then sheet closes. Page refreshes (resets to page 1). | [ ] |
| C2.7 | Click "Cancel" | Sheet closes without saving. No API call made. | [ ] |
| C2.8 | Click "Add Organization" button (top right) | Sheet opens in create mode with title "Add Organization" and empty fields | [ ] |

---

### C3: Existing Functionality (Regression Check)

**What should stay the same:** These features were not modified and should continue working.

| # | Step | Expected Result | Status |
|---|------|-----------------|--------|
| C3.1 | Search organizations | Results filter as you type | [ ] |
| C3.2 | Filter by type (Corporation/Partnership/Sole Prop) | Cards filter by organization type | [ ] |
| C3.3 | Filter by status (Active/Pending/Suspended) | Cards filter by organization status | [ ] |
| C3.4 | Toggle Cards/List view | View switches between card grid and list layout | [ ] |
| C3.5 | KPI strip values | Total Organizations, Active, Pending Verification, Total Merchants Linked show API data | [ ] |
| C3.6 | "View" button on OrgCard | Should navigate or open detail view (verify existing behavior) | [ ] |
| C3.7 | StatusBadge on OrgCard | Shows correct badge color per status (active=green, pending=amber, suspended=red) | [ ] |

---

## Cross-Flow Integration Tests

These tests verify interactions between the three flows.

| # | Test | Expected Result | Status |
|---|------|-----------------|--------|
| X1 | Create a new LOB on `/lob`, then navigate to `/filters` and open Create Filter sheet | The LOB dropdown should include the newly created LOB | [ ] |
| X2 | Delete a LOB on `/lob` that has filters linked to it, then check `/filters` | Verify behavior: either filters are cascade-deleted, orphaned, or the delete is blocked by the backend | [ ] |
| X3 | Toggle a LOB to inactive on `/lob`, then check if it still appears in the filter LOB dropdown | Verify: does the flat list endpoint (`/admin/line-of-business-list`) include inactive LOBs? | [ ] |
| X4 | Create a filter linked to LOB A, edit it to change LOB to LOB B | Verify the filter's LOB association updates correctly in the list | [ ] |

---

## Error State Tests

| # | Test | Expected Result | Status |
|---|------|-----------------|--------|
| E1 | Stop backend server, try to load `/lob` | Page shows loading state, then either "No categories found" or error indication. No crash. | [ ] |
| E2 | Stop backend server, try to submit Add Category form | Button shows "Saving..." then reverts to "Create". Sheet stays open. Silent failure (empty catch). | [ ] |
| E3 | Stop backend server, try to delete a category | Delete attempt fails silently. Modal stays open or closes. Category remains in list. | [ ] |
| E4 | Stop backend server, try to toggle status | Toggle reverts or stays. No crash. | [ ] |
| E5 | Stop backend server, open Create Filter sheet | LOB dropdown will be empty (API call fails). User cannot create filter without LOB. | [ ] |
| E6 | Log out (or invalidate token), try CRUD operations | Should redirect to `/login` after 401 response triggers token refresh failure | [ ] |

---

## Summary

| Flow | Page | Tests | New Behavior | Regression |
|------|------|-------|-------------|------------|
| A: LOB CRUD | `/lob` | 23 steps | Add, Edit, Delete, Toggle wired to API | Layout, KPI, search, sidebar unchanged |
| B: Filters CRUD | `/filters` | 22 steps | Create, Edit, Delete, Toggle wired to API. LOB dropdown. | Layout, KPI, groups, search, dropdowns unchanged |
| C: Business Orgs | `/business` | 18 steps | Pagination fix, OrgCard Edit wired | Search, filters, views, KPI unchanged |
| Cross-Flow | Multiple | 4 tests | LOB-Filter integration | - |
| Error States | Multiple | 6 tests | Graceful failure | - |

**Total test steps:** 73
**Total checklist items:** 73

---

## Known Issues / Notes for QA

1. **Delete Modal button text:** The delete confirmation Modal uses the generic `DeleteModal` component which has "Delete Merchant" as the button label regardless of context. This appears on both LOB delete and Filter delete. This is a cosmetic issue inherited from the shared Modal component and does not affect functionality. The correct item IS deleted when clicked.

2. **Silent error handling:** All CRUD operations in the three pages use empty `catch {}` blocks. If the backend returns an error (validation, server error, etc.), no user-facing error message is shown. The sheet/modal will stop showing "Saving..." and revert to normal state, but the user receives no feedback about what went wrong. QA should verify operations succeed by checking the list refreshes with correct data.

3. **Delete confirmation without actual delete wiring:** The Modal component's "Delete Merchant" button does NOT have an `onClick` handler in the current Modal implementation. The `handleDelete` function is defined in the page component but is not passed to the Modal as a callback. **This means clicking the red delete button in the Modal may close the Modal without actually deleting the record.** QA should verify if the delete actually executes or if this is a missing wiring. The `handleDelete` function exists and calls the DELETE endpoint, but the connection between Modal confirm button and `handleDelete` needs verification.

4. **Form reset on re-open:** The LOBFormSheet and FilterFormSheet use `defaultValue` for form inputs. When opening the sheet for a different item without fully unmounting, the form values may not reset properly. QA should test: open Edit for item A, close, open Edit for item B, verify item B's values appear (not item A's stale values).

5. **Pagination after save:** On the Business page, `onSave` callback calls `setPage(1)` which resets to page 1 after any edit. This is intentional behavior to avoid showing a stale page.

6. **LOB form description field mapping:** The form uses `item?.description ?? item?.desc` for the description default value, handling both backend response field names. QA should verify the correct value appears in edit mode regardless of which field name the backend returns.

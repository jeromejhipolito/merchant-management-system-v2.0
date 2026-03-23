# Browser E2E Integration Test Report

**Plan:** Merchant Management CRUD
**Branch:** master
**Date:** 2026-03-05
**Auth Type:** direct_token (cookie: mms_access_token)

## QA Integration Test Cases

| TC # | Test Case | Operation | Status | Notes |
|------|-----------|-----------|--------|-------|
| TC-001 | User can access authenticated app via token injection | AUTH | PASSED | |
| TC-002 | Admin can view Merchants list page | VIEW | PASSED | 0 records, empty state |
| TC-003 | Status tab filter "Pending" | FILTER | N/A | No data to filter |
| TC-004 | Search input fires API request | SEARCH | N/A | No data to search |
| TC-005 | Navigate to Enroll Merchant form | VIEW | PASSED | 17 form fields found |
| TC-006 | Form shows validation on empty submit | VALIDATION | PASSED | 4 client-side errors shown |
| TC-007 | Admin can create merchant via Enroll form | CREATE | FAILED | INCOMPLETE_IMPLEMENTATION - Save button not wired |
| TC-008 | Navigate to Merchant detail page | VIEW | N/A | No merchant data |
| TC-009 | [COMP] KPI strip displays correctly | COMPONENT | PASSED | 4 KPI cards found |
| TC-010 | [COMP-NEG] No JS errors during CRUD flow | ADVERSARIAL | PASSED | 0 console errors |
| TC-011 | [COMP-NEG] Page persists after hard refresh | ADVERSARIAL | PASSED | Auth maintained |
| TC-012 | [GAP] Category filter - no backend support | GAP | REMOVED_FROM_FE | Dead UI removed |
| TC-013 | [GAP] Date filter - no backend support | GAP | REMOVED_FROM_FE | Dead UI removed |
| TC-014 | [GAP] Status tabs wrong enum values | GAP | FIXED_IN_FE | Values aligned to backend enum |

### Summary

| Metric | Value |
|--------|-------|
| Total | 14 |
| Passed | 7 |
| Failed | 1 |
| N/A | 3 |
| Gaps Resolved | 3 (2 removed, 1 fixed) |
| Pass Rate (excl. N/A & gaps) | 87.5% (7/8) |

### Feature: Merchant Management (/merchants)

**Feature Type:** FULL CRUD (list + enroll + detail)
**Components Found:** Search, StatusTabs, KPI Strip, DataTable, Pagination, Enroll Form

**CRUD Operations:**
- VIEW: PASSED (list page loads, API returns 200, empty state renders correctly)
- CREATE: FAILED (Enroll form exists but Save button has no handler - INCOMPLETE_IMPLEMENTATION)
- EDIT: NOT TESTED (no data, no edit UI discovered)
- DELETE: NOT TESTED (no data, no delete UI discovered)
- SEARCH: N/A (no data to search)
- FILTER: N/A (no data to filter, but status tabs now aligned to backend enum)

### Functionality Gaps Found & Resolved

| # | Page | Component | Gap Type | Decision | Action Taken |
|---|------|-----------|----------|----------|-------------|
| 1 | /merchants | Category FilterSelect | PARAM_NOT_SUPPORTED | Remove | Deleted from page.jsx |
| 2 | /merchants | Date FilterSelect | PARAM_NOT_SUPPORTED | Remove | Deleted from page.jsx |
| 3 | /merchants | StatusTabs values | VALUE_MISMATCH | Fix | Changed to match ApprovalStatus enum |
| 4 | /merchants/enroll | Save Merchant button | INCOMPLETE_IMPLEMENTATION | TODO | Needs react-hook-form + API wiring |

### Code Changes Made During Testing

1. **`src/app/merchants/page.jsx`:**
   - Removed `FilterSelect` import (unused after gap cleanup)
   - Removed `categoryOptions` array (dead code - not wired to API)
   - Removed `dateOptions` array (dead code - not wired to API)
   - Removed 2x `<FilterSelect>` JSX elements + divider
   - Changed `statusTabs` values: `active/pending/suspended` -> `pending/for approval/approved/rejected`
   - Changed KPI labels: `Active/Pending Review/Suspended` -> `Approved/Pending/Rejected`
   - Changed KPI data keys: `meta.statistics.active/suspended` -> `meta.statistics.approved/rejected`

### Backend Contract

**Endpoint:** `GET /api/v1/admin/merchants`
**Allowed Filters:** multi_column_search, name, code, registration_no, email, phone, is_active, status
**Allowed Sorts:** created_at (default -created_at), name, registration_no, code, email, phone, is_active, status
**Status Enum (ApprovalStatus):** pending, approved, rejected, for approval, cancelled, for signing

**Backend Probes:**
- `filter[status]=active` -> 200 (0 records) - NOT a valid enum value
- `filter[status]=pending` -> 200 (0 records) - valid
- `filter[multi_column_search]=test` -> 500 (SERVER ERROR - backend bug)
- `filter[status]=suspended` -> 200 (0 records) - NOT a valid enum value

### Self-Healing Log

| TC | Cycle | Diagnosis | Fix Applied |
|----|-------|-----------|-------------|
| TC-007 | 1 | INCOMPLETE_IMPLEMENTATION | Diagnosed as missing onClick handler. Backend endpoint exists. Escalated to Step D as TODO_FRONTEND. |

### Known Issues

1. **`filter[multi_column_search]` returns 500** - Backend crashes when this filter is used. Needs backend investigation.
2. **Enroll form not functional** - Save Merchant button has no handler. Needs: react-hook-form state management, form validation with Zod, onSubmit handler calling `POST /admin/merchant/manual-create`.
3. **0 merchants in DB** - Many CRUD tests were N/A due to empty database. Re-run after creating test merchants for full coverage.

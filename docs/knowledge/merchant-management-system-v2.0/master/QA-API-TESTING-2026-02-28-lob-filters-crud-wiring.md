# QA API Testing Report: LOB & Filters CRUD Wiring + Business Orgs Pagination Fix

**Date:** 2026-02-28
**Plan:** LOB & Filters CRUD Wiring + Business Orgs Pagination Fix
**Repo:** merchant-management-system-v2.0 (Frontend)
**Backend:** merchant-management-system (Laravel 11)
**Base URL:** `http://merchant-management-system.test/api/v1`
**Auth:** Bearer token (OAuth2 via Laravel Passport)
**Required Header:** `X-API-Version: 1.1.0`
**Cross-Repo Impact:** All 7 REST contracts matched (0 broken). No AMQP contracts. No backend changes needed.

---

## Pre-Test Setup

### Authentication

All endpoints require admin authentication. Obtain a Bearer token before testing:

```bash
curl -X POST http://merchant-management-system.test/oauth/token \
  -H "Content-Type: application/x-www-form-urlencoded" \
  -d "grant_type=password&client_id={PASSPORT_CLIENT_ID}&username={admin_email}&password={admin_password}"
```

Save the `access_token` from the response. All subsequent requests use:

```
Authorization: Bearer {access_token}
Accept: application/json
Content-Type: application/json
X-API-Version: 1.1.0
```

### Response Envelope

All endpoints return the standard `ApiResponse` envelope:

```json
{
  "success": true,
  "message": "...",
  "data": { ... },
  "meta": { ... }
}
```

---

## Domain 1: Line of Business (LOB) Endpoints

All LOB endpoints are under `/admin/line-of-business`. These endpoints existed in the backend but were **never consumed by the frontend** until this change.

---

### TEST 1.1: Create LOB Category

**Endpoint:** `POST /admin/line-of-business`
**Status:** NEW BEHAVIOR (endpoint existed, now called from LOBFormSheet in `src/app/lob/page.jsx`)
**Frontend Trigger:** Click "Add Category" button, fill form, submit

#### Request

```bash
curl -X POST http://merchant-management-system.test/api/v1/admin/line-of-business \
  -H "Authorization: Bearer {token}" \
  -H "Accept: application/json" \
  -H "Content-Type: application/json" \
  -H "X-API-Version: 1.1.0" \
  -d '{
    "name": "Food & Beverage",
    "description": "Restaurants, cafes, and food service businesses",
    "remarks": "Highest merchant density category",
    "status": "active"
  }'
```

#### Expected Fields

| Field | Required | Type | Values | Notes |
|-------|----------|------|--------|-------|
| `name` | Yes | string | any | Category name |
| `description` | No | string | any | Brief description |
| `remarks` | No | string | any | Internal notes |
| `status` | No | string | `active`, `inactive` | Defaults to `active` if omitted |

#### Expected Response (201 Created)

```json
{
  "success": true,
  "message": "Line of business created successfully",
  "data": {
    "id": 1,
    "name": "Food & Beverage",
    "description": "Restaurants, cafes, and food service businesses",
    "remarks": "Highest merchant density category",
    "status": "active",
    "created_at": "2026-02-28T10:00:00.000000Z",
    "updated_at": "2026-02-28T10:00:00.000000Z"
  }
}
```

#### Validation Error Response (422)

```bash
curl -X POST http://merchant-management-system.test/api/v1/admin/line-of-business \
  -H "Authorization: Bearer {token}" \
  -H "Accept: application/json" \
  -H "Content-Type: application/json" \
  -H "X-API-Version: 1.1.0" \
  -d '{}'
```

```json
{
  "success": false,
  "message": "Validation failed",
  "errors": {
    "name": ["The name field is required."]
  }
}
```

#### Test Checklist

- [ ] 201 returned with valid payload
- [ ] 422 returned when `name` is missing
- [ ] 422 returned when `name` is empty string
- [ ] 401 returned without Bearer token
- [ ] Record appears in subsequent GET list call
- [ ] `status` defaults to `active` when omitted

---

### TEST 1.2: Update LOB Category

**Endpoint:** `PUT /admin/line-of-business/{id}`
**Status:** NEW BEHAVIOR (endpoint existed, now called from LOBFormSheet edit mode and toggle handler)
**Frontend Trigger:** Click pencil/edit icon on a category row, modify fields, submit. Also triggered by Toggle status click.

#### Request (Full Edit)

```bash
curl -X PUT http://merchant-management-system.test/api/v1/admin/line-of-business/1 \
  -H "Authorization: Bearer {token}" \
  -H "Accept: application/json" \
  -H "Content-Type: application/json" \
  -H "X-API-Version: 1.1.0" \
  -d '{
    "name": "Food & Beverage Updated",
    "description": "Updated description for F&B category",
    "remarks": "Updated internal notes",
    "status": "active"
  }'
```

#### Request (Toggle Status Only)

The frontend sends only the `status` field when toggling:

```bash
curl -X PUT http://merchant-management-system.test/api/v1/admin/line-of-business/1 \
  -H "Authorization: Bearer {token}" \
  -H "Accept: application/json" \
  -H "Content-Type: application/json" \
  -H "X-API-Version: 1.1.0" \
  -d '{
    "status": "inactive"
  }'
```

#### Expected Response (200 OK)

```json
{
  "success": true,
  "message": "Line of business updated successfully",
  "data": {
    "id": 1,
    "name": "Food & Beverage Updated",
    "description": "Updated description for F&B category",
    "remarks": "Updated internal notes",
    "status": "active",
    "created_at": "2026-02-28T10:00:00.000000Z",
    "updated_at": "2026-02-28T10:05:00.000000Z"
  }
}
```

#### Test Checklist

- [ ] 200 returned with valid full update payload
- [ ] 200 returned with status-only payload (toggle)
- [ ] Status toggles correctly between `active` and `inactive`
- [ ] 404 returned for non-existent ID
- [ ] 422 returned if `status` value is invalid (not `active`/`inactive`)
- [ ] 401 returned without Bearer token
- [ ] Updated values reflected in subsequent GET call

---

### TEST 1.3: Delete LOB Category

**Endpoint:** `DELETE /admin/line-of-business/{id}`
**Status:** NEW BEHAVIOR (endpoint existed, now called from delete button via Modal confirmation)
**Frontend Trigger:** Click trash icon on a category row, Modal opens, confirm delete

#### Request

```bash
curl -X DELETE http://merchant-management-system.test/api/v1/admin/line-of-business/1 \
  -H "Authorization: Bearer {token}" \
  -H "Accept: application/json" \
  -H "X-API-Version: 1.1.0"
```

#### Expected Response (200 OK)

```json
{
  "success": true,
  "message": "Line of business deleted successfully",
  "data": null
}
```

#### Test Checklist

- [ ] 200 returned for existing record
- [ ] 404 returned for non-existent ID
- [ ] 404 returned when deleting already-deleted record (soft-delete)
- [ ] 401 returned without Bearer token
- [ ] Record no longer appears in subsequent GET list call
- [ ] Verify soft-delete (record still in DB with `deleted_at` timestamp if applicable)
- [ ] Verify cascade behavior: if LOB has associated filters, confirm delete is blocked or filters are handled

---

### TEST 1.4: Get Flat LOB List (Dropdown)

**Endpoint:** `GET /admin/line-of-business-list`
**Status:** NEW BEHAVIOR (endpoint existed, now consumed by FilterFormSheet LOB dropdown in `src/app/filters/page.jsx`)
**Frontend Trigger:** Opening the Create/Edit Filter sheet automatically fetches this list to populate the "Line of Business" dropdown

#### Request

```bash
curl -X GET http://merchant-management-system.test/api/v1/admin/line-of-business-list \
  -H "Authorization: Bearer {token}" \
  -H "Accept: application/json" \
  -H "X-API-Version: 1.1.0"
```

#### Expected Response (200 OK)

```json
{
  "success": true,
  "message": "Line of business list retrieved",
  "data": [
    {
      "id": 1,
      "name": "Food & Beverage"
    },
    {
      "id": 2,
      "name": "Retail & Shopping"
    },
    {
      "id": 3,
      "name": "Entertainment & Leisure"
    }
  ]
}
```

#### Test Checklist

- [ ] 200 returned with array of LOB records
- [ ] Each record has at minimum `id` and `name` fields
- [ ] Only active LOBs are returned (or all -- verify backend behavior)
- [ ] 401 returned without Bearer token
- [ ] Empty array returned when no LOB records exist
- [ ] Response is a flat list (no pagination, no nested objects) suitable for dropdown

---

## Domain 2: General Filter Endpoints

All Filter endpoints are under `/admin/general-filter`. These endpoints existed in the backend but were **never consumed by the frontend** until this change.

---

### TEST 2.1: Create Filter

**Endpoint:** `POST /admin/general-filter`
**Status:** NEW BEHAVIOR (endpoint existed, now called from FilterFormSheet in `src/app/filters/page.jsx`)
**Frontend Trigger:** Click "Create Filter" button, fill form including LOB dropdown, submit

#### Request

```bash
curl -X POST http://merchant-management-system.test/api/v1/admin/general-filter \
  -H "Authorization: Bearer {token}" \
  -H "Accept: application/json" \
  -H "Content-Type: application/json" \
  -H "X-API-Version: 1.1.0" \
  -d '{
    "name": "Price Range",
    "line_of_business_id": 1,
    "description": "Filter merchants by price range tier",
    "remarks": "Used in search and discovery",
    "status": "active"
  }'
```

#### Expected Fields

| Field | Required | Type | Values | Notes |
|-------|----------|------|--------|-------|
| `name` | Yes | string | any | Filter name |
| `line_of_business_id` | Yes | integer | existing LOB ID | Foreign key to line_of_business table |
| `description` | No | string | any | Brief description |
| `remarks` | No | string | any | Internal notes |
| `status` | No | string | `active`, `inactive` | Defaults to `active` if omitted |

#### Expected Response (201 Created)

```json
{
  "success": true,
  "message": "General filter created successfully",
  "data": {
    "id": 1,
    "name": "Price Range",
    "line_of_business_id": 1,
    "description": "Filter merchants by price range tier",
    "remarks": "Used in search and discovery",
    "status": "active",
    "created_at": "2026-02-28T10:00:00.000000Z",
    "updated_at": "2026-02-28T10:00:00.000000Z"
  }
}
```

#### Validation Error Response (422)

```bash
curl -X POST http://merchant-management-system.test/api/v1/admin/general-filter \
  -H "Authorization: Bearer {token}" \
  -H "Accept: application/json" \
  -H "Content-Type: application/json" \
  -H "X-API-Version: 1.1.0" \
  -d '{}'
```

```json
{
  "success": false,
  "message": "Validation failed",
  "errors": {
    "name": ["The name field is required."],
    "line_of_business_id": ["The line of business id field is required."]
  }
}
```

#### Test Checklist

- [ ] 201 returned with valid payload
- [ ] 422 returned when `name` is missing
- [ ] 422 returned when `line_of_business_id` is missing
- [ ] 422 returned when `line_of_business_id` references non-existent LOB
- [ ] 401 returned without Bearer token
- [ ] Record appears in subsequent GET list call
- [ ] `status` defaults to `active` when omitted

---

### TEST 2.2: Update Filter

**Endpoint:** `PUT /admin/general-filter/{id}`
**Status:** NEW BEHAVIOR (endpoint existed, now called from FilterFormSheet edit mode and toggle handler)
**Frontend Trigger:** Click pencil/edit icon on a filter row, modify fields, submit. Also triggered by Toggle status click.

#### Request (Full Edit)

```bash
curl -X PUT http://merchant-management-system.test/api/v1/admin/general-filter/1 \
  -H "Authorization: Bearer {token}" \
  -H "Accept: application/json" \
  -H "Content-Type: application/json" \
  -H "X-API-Version: 1.1.0" \
  -d '{
    "name": "Price Range Updated",
    "line_of_business_id": 2,
    "description": "Updated description",
    "remarks": "Updated internal notes",
    "status": "active"
  }'
```

#### Request (Toggle Status Only)

The frontend sends only the `status` field when toggling:

```bash
curl -X PUT http://merchant-management-system.test/api/v1/admin/general-filter/1 \
  -H "Authorization: Bearer {token}" \
  -H "Accept: application/json" \
  -H "Content-Type: application/json" \
  -H "X-API-Version: 1.1.0" \
  -d '{
    "status": "inactive"
  }'
```

#### Expected Response (200 OK)

```json
{
  "success": true,
  "message": "General filter updated successfully",
  "data": {
    "id": 1,
    "name": "Price Range Updated",
    "line_of_business_id": 2,
    "description": "Updated description",
    "remarks": "Updated internal notes",
    "status": "active",
    "created_at": "2026-02-28T10:00:00.000000Z",
    "updated_at": "2026-02-28T10:10:00.000000Z"
  }
}
```

#### Test Checklist

- [ ] 200 returned with valid full update payload
- [ ] 200 returned with status-only payload (toggle)
- [ ] Status toggles correctly between `active` and `inactive`
- [ ] `line_of_business_id` can be changed to a different valid LOB
- [ ] 404 returned for non-existent filter ID
- [ ] 422 returned if `line_of_business_id` references non-existent LOB
- [ ] 422 returned if `status` value is invalid
- [ ] 401 returned without Bearer token
- [ ] Updated values reflected in subsequent GET call

---

### TEST 2.3: Delete Filter

**Endpoint:** `DELETE /admin/general-filter/{id}`
**Status:** NEW BEHAVIOR (endpoint existed, now called from delete button via Modal confirmation)
**Frontend Trigger:** Click trash icon on a filter row, Modal opens, confirm delete

#### Request

```bash
curl -X DELETE http://merchant-management-system.test/api/v1/admin/general-filter/1 \
  -H "Authorization: Bearer {token}" \
  -H "Accept: application/json" \
  -H "X-API-Version: 1.1.0"
```

#### Expected Response (200 OK)

```json
{
  "success": true,
  "message": "General filter deleted successfully",
  "data": null
}
```

#### Test Checklist

- [ ] 200 returned for existing record
- [ ] 404 returned for non-existent ID
- [ ] 404 returned when deleting already-deleted record (soft-delete)
- [ ] 401 returned without Bearer token
- [ ] Record no longer appears in subsequent GET list call
- [ ] Verify soft-delete behavior (record still in DB with `deleted_at` timestamp if applicable)

---

## Domain 3: Business Organizations (Pagination Fix)

No new endpoints were added for Business Organizations. The fix was purely frontend: the `page` state variable is now passed to the API call, enabling dynamic pagination.

---

### TEST 3.1: Verify Dynamic Pagination

**Endpoint:** `GET /business-organizations` (existing, no changes)
**Status:** EXISTING BEHAVIOR -- the endpoint already supported pagination. The frontend now correctly passes the `page` parameter.

#### Request (Page 1)

```bash
curl -X GET "http://merchant-management-system.test/api/v1/business-organizations?page=1" \
  -H "Authorization: Bearer {token}" \
  -H "Accept: application/json" \
  -H "X-API-Version: 1.1.0"
```

#### Request (Page 2)

```bash
curl -X GET "http://merchant-management-system.test/api/v1/business-organizations?page=2" \
  -H "Authorization: Bearer {token}" \
  -H "Accept: application/json" \
  -H "X-API-Version: 1.1.0"
```

#### Expected Response (200 OK)

```json
{
  "success": true,
  "message": "Business organizations retrieved",
  "data": [
    {
      "id": 1,
      "name": "Betrnk Tours Inc.",
      "reg": "REG-2024-PH-00001",
      "type": "Corporation",
      "status": "active",
      "owner": "John Doe",
      "address": "Manila, Philippines",
      "since": "2024-01-15",
      "merchants": 12
    }
  ],
  "meta": {
    "current_page": 1,
    "last_page": 3,
    "per_page": 9,
    "total": 25,
    "from": 1,
    "to": 9,
    "statistics": {
      "total": 25,
      "active": 20,
      "pending": 3,
      "total_merchants": 150
    }
  }
}
```

#### Test Checklist

- [ ] `meta.current_page` matches the requested `page` parameter
- [ ] `meta.last_page` is consistent across page requests
- [ ] `meta.total` is consistent across page requests
- [ ] `meta.from` and `meta.to` update correctly per page
- [ ] Different data returned for page 1 vs page 2
- [ ] Last page returns remaining records (may be fewer than `per_page`)
- [ ] Page beyond `last_page` returns empty data array
- [ ] 401 returned without Bearer token

---

## Summary

| # | Endpoint | Method | Path | Status | Domain |
|---|----------|--------|------|--------|--------|
| 1.1 | Create LOB | POST | `/admin/line-of-business` | NEW BEHAVIOR | LOB |
| 1.2 | Update LOB | PUT | `/admin/line-of-business/{id}` | NEW BEHAVIOR | LOB |
| 1.3 | Delete LOB | DELETE | `/admin/line-of-business/{id}` | NEW BEHAVIOR | LOB |
| 1.4 | Flat LOB List | GET | `/admin/line-of-business-list` | NEW BEHAVIOR | LOB |
| 2.1 | Create Filter | POST | `/admin/general-filter` | NEW BEHAVIOR | Filters |
| 2.2 | Update Filter | PUT | `/admin/general-filter/{id}` | NEW BEHAVIOR | Filters |
| 2.3 | Delete Filter | DELETE | `/admin/general-filter/{id}` | NEW BEHAVIOR | Filters |
| 3.1 | List Business Orgs | GET | `/business-organizations?page=N` | PAGINATION FIX | Business |

**Total tests:** 8 endpoint scenarios
**Total checklist items:** 52
**Backend changes required:** None (all endpoints already exist)
**Contract status:** 7/7 REST contracts matched, 0 broken

---

## Notes for QA

1. **NEW BEHAVIOR meaning:** These endpoints already existed in the backend and were testable via Postman. The "new" aspect is that the frontend now actively calls them. Verify the backend still responds correctly since these endpoints may not have been exercised at the same frequency before.

2. **Toggle status pattern:** The frontend sends a `PUT` request with only `{ "status": "inactive" }` or `{ "status": "active" }`. Verify the backend accepts partial updates (only status field) without requiring all other fields.

3. **Soft-delete behavior:** The frontend Modal text says "This will soft-delete the category. It can be restored later." Verify the backend actually implements soft-delete (using Laravel `SoftDeletes` trait) and not hard delete.

4. **LOB dropdown dependency:** The FilterFormSheet fetches `/admin/line-of-business-list` on open. If this endpoint is slow or returns empty, the LOB dropdown in the filter form will be empty, making filter creation impossible. Verify this endpoint responds quickly and returns at least the `id` and `name` fields.

5. **Error handling:** The frontend catches errors silently (empty `catch {}` blocks). While this prevents crashes, it means backend errors will not show user-facing messages. QA should verify backend error responses are still properly structured even if the frontend does not display them.

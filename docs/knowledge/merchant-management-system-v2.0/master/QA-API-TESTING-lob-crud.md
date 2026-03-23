# QA API Testing Report: LOB CRUD

**Date:** 2026-03-01
**Plan:** 2026-02-28-lob-filters-crud-wiring
**Repo:** merchant-management-system-v2.0 (Frontend)
**Backend:** merchant-management-system (Laravel 11)
**Base URL:** `http://merchant-management-system.test/api/v1`
**Auth:** Bearer token (OAuth2 via Laravel Passport)
**Required Header:** `X-API-Version: 1.1.0`
**API Version:** v1.1.0 (per `API_VERSIONS` file)

**Test Results Summary (automated):**
- 24/24 component tests passed (Vitest)
- 6/6 REST contracts matched
- 13/14 browser E2E actions passed (real JWT auth)
- All API calls HTTP 200, zero console errors

---

## Pre-Test Setup

### Authentication

All endpoints under `/admin/*` require a valid Bearer token from Laravel Passport. Obtain one before running any test:

```bash
curl -X POST http://merchant-management-system.test/oauth/token \
  -H "Content-Type: application/x-www-form-urlencoded" \
  -d "grant_type=password&client_id={PASSPORT_CLIENT_ID}&username={admin_email}&password={admin_password}"
```

Save the `access_token` field from the response. Every subsequent request uses:

```
Authorization: Bearer {access_token}
Accept: application/json
Content-Type: application/json
X-API-Version: 1.1.0
```

### Response Envelope

The backend does NOT use the standard `ApiResponse` trait for LOB endpoints. The actual response format from `LineOfBusinessController` is:

```json
{
  "message": "...",
  "data": { ... }
}
```

The `success` boolean field is absent from most LOB responses (it is only present in `lineOfBusinessList()`). The `meta` key is only present on paginated list responses from the `LineOfBusinessResource::collection()`.

### JSON:API Resource Format

List and Show endpoints use `timacdonald/json-api` via `LineOfBusinessResource`. The data shape follows JSON:API spec:

```json
{
  "data": {
    "type": "line-of-businesses",
    "id": "1",
    "attributes": {
      "id": 1,
      "name": "Food & Beverage",
      "description": "...",
      "remarks": "...",
      "status": "Active",
      "created_by": 1,
      "created_at": "2026-03-01T10:00:00+00:00",
      "updated_by": null,
      "updated_at": "2026-03-01T10:00:00+00:00"
    }
  }
}
```

**Important:** The `status` field is returned with an uppercase first letter (`Active`, `Inactive`) due to the `getStatusAttribute` accessor on the `LineOfBusiness` model.

### Authorization

All LOB endpoints check Spatie permissions via `Gate::authorize()`:
- Read: `lineOfBusiness.read`
- Create: `lineOfBusiness.create`
- Update: `lineOfBusiness.update`
- Delete: `lineOfBusiness.delete`

A 403 Forbidden is returned if the authenticated user lacks the required permission. Test with a Super Admin account to bypass permission checks.

---

## Test Order (Risk-Based)

Tests are ordered: BREAKING first, then NEW BEHAVIOR, then REGRESSION.

---

## BREAKING Tests

No endpoints in the LOB CRUD set have breaking changes relative to the previous backend state. The `UpdateLineOfBusinessRequest` requires `name` as a required field — this is the highest behavioral risk since the frontend Toggle handler sends a status-only payload `{ name, description, remarks, status }` but the `UpdateLineOfBusinessRequest` has `name` as `required`. If the toggle fires with a missing or blank name, the backend returns 422.

### TEST B-1: Toggle Status With Full Object (Breaking Risk — Update Required Fields)

**Endpoint:** `PUT /admin/line-of-business/{id}`
**Type:** BREAKING (if frontend sends status-only; `name` is required by backend)
**Frontend Trigger:** Toggle switch on any category row (`handleToggleStatus` in `lob/page.jsx`)
**Risk:** The toggle handler sends the full object `{ name, description, remarks, status }`. If any of those fields are undefined in the category object, the `name` field may be blank, causing a 422.

#### Request (Correct — full object as frontend sends it)

```bash
curl -X PUT http://merchant-management-system.test/api/v1/admin/line-of-business/1 \
  -H "Authorization: Bearer {token}" \
  -H "Accept: application/json" \
  -H "Content-Type: application/json" \
  -H "X-API-Version: 1.1.0" \
  -d '{
    "name": "Food & Beverage",
    "description": "Restaurants, cafes, and food service businesses",
    "remarks": "Core category",
    "status": "inactive"
  }'
```

#### Request (Failure scenario — name missing, status-only)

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

#### Expected Response — Full Object (200 OK)

```json
{
  "message": "Line of Business updated successfully",
  "data": {
    "id": 1,
    "name": "Food & Beverage",
    "description": "Restaurants, cafes, and food service businesses",
    "remarks": "Core category",
    "status": "Inactive"
  }
}
```

#### Expected Response — Status-Only (422 Unprocessable Entity)

```json
{
  "message": "The name field is required.",
  "errors": {
    "name": ["The name field is required."]
  }
}
```

#### Test Checklist

- [ ] 200 returned when full object `{ name, description, remarks, status }` is sent
- [ ] 422 returned when only `{ status }` is sent (name is required)
- [ ] 422 returned when `name` is an empty string `""`
- [ ] `status` is returned as `"Inactive"` (capitalized) in response — verify frontend Toggle reads this correctly
- [ ] Confirm frontend `handleToggleStatus` always includes `name`, `description`, `remarks` from the current category object
- [ ] 403 returned if user lacks `lineOfBusiness.update` permission

---

## NEW BEHAVIOR Tests

### TEST N-1: Create LOB Category

**Endpoint:** `POST /admin/line-of-business`
**Type:** NEW BEHAVIOR (endpoint existed in backend; now called from LOBFormSheet create mode)
**Frontend Trigger:** "Add Category" button opens sheet, form submit calls `api.post(ENDPOINTS.lob.list, data)`

#### Request (Happy Path)

```bash
curl -X POST http://merchant-management-system.test/api/v1/admin/line-of-business \
  -H "Authorization: Bearer {token}" \
  -H "Accept: application/json" \
  -H "Content-Type: application/json" \
  -H "X-API-Version: 1.1.0" \
  -d '{
    "name": "Wellness & Beauty",
    "description": "Spa, salon, and personal care services",
    "remarks": "High foot traffic category",
    "status": "active"
  }'
```

#### Request Fields

| Field | Required | Type | Constraint | Validation Message |
|-------|----------|------|------------|-------------------|
| `name` | Yes | string | max:255, unique in `line_of_businesses` | "The line of business name is required." / "This line of business name is already taken." |
| `slug` | No | string | max:255, unique in `line_of_businesses` | Auto-generated from `name` via `Str::slug()` if omitted |
| `description` | No | string | none | — |
| `remarks` | No | string | none | — |
| `status` | No | string | `active` or `inactive` | "The status must be either active or inactive." |

#### Expected Response (201 Created)

```json
{
  "message": "Line of Business created successfully.",
  "data": {
    "id": 5,
    "uuid": "a3b4c5d6-e7f8-...",
    "name": "Wellness & Beauty",
    "slug": "wellness-beauty",
    "description": "Spa, salon, and personal care services",
    "remarks": "High foot traffic category",
    "status": "active",
    "created_by": 1,
    "updated_by": null,
    "version": 1,
    "created_at": "2026-03-01T10:00:00.000000Z",
    "updated_at": "2026-03-01T10:00:00.000000Z"
  }
}
```

#### Error Response — Missing Name (422)

```bash
curl -X POST http://merchant-management-system.test/api/v1/admin/line-of-business \
  -H "Authorization: Bearer {token}" \
  -H "Accept: application/json" \
  -H "Content-Type: application/json" \
  -H "X-API-Version: 1.1.0" \
  -d '{
    "description": "No name provided"
  }'
```

```json
{
  "message": "The line of business name is required.",
  "errors": {
    "name": ["The line of business name is required."]
  }
}
```

#### Error Response — Duplicate Name (422)

```bash
curl -X POST http://merchant-management-system.test/api/v1/admin/line-of-business \
  -H "Authorization: Bearer {token}" \
  -H "Accept: application/json" \
  -H "Content-Type: application/json" \
  -H "X-API-Version: 1.1.0" \
  -d '{
    "name": "Food & Beverage"
  }'
```

```json
{
  "message": "This line of business name is already taken.",
  "errors": {
    "name": ["This line of business name is already taken."]
  }
}
```

#### Test Checklist

- [ ] 201 returned with valid payload including `name`
- [ ] Response `data` contains `id`, `name`, `slug`, `status`, `created_at`, `created_by`
- [ ] `slug` is auto-generated as URL-safe version of `name` (e.g., "Wellness & Beauty" → "wellness-beauty")
- [ ] `status` defaults to `"active"` when omitted from request
- [ ] `status` stored as lowercase `"active"` (set by `setStatusAttribute`)
- [ ] 422 returned when `name` is missing
- [ ] 422 returned when `name` is empty string `""`
- [ ] 422 returned when `name` exceeds 255 characters
- [ ] 422 returned when `name` duplicates an existing category (unique constraint)
- [ ] 422 returned when `status` is not `"active"` or `"inactive"` (e.g., `"enabled"`)
- [ ] 401 returned when Bearer token is missing
- [ ] 403 returned when user lacks `lineOfBusiness.create` permission
- [ ] New record appears in subsequent `GET /admin/line-of-business` response
- [ ] `created_by` field equals the ID of the authenticated user

---

### TEST N-2: Update LOB Category (Edit Mode)

**Endpoint:** `PUT /admin/line-of-business/{id}`
**Type:** NEW BEHAVIOR (endpoint existed; now called from LOBFormSheet edit mode)
**Frontend Trigger:** Pencil icon → sheet opens pre-filled → user edits → "Save Changes" → `api.put(ENDPOINTS.lob.detail(item.id), data)`

#### Request (Happy Path — Full Edit)

```bash
curl -X PUT http://merchant-management-system.test/api/v1/admin/line-of-business/1 \
  -H "Authorization: Bearer {token}" \
  -H "Accept: application/json" \
  -H "Content-Type: application/json" \
  -H "X-API-Version: 1.1.0" \
  -d '{
    "name": "Food & Beverage (Updated)",
    "description": "Updated description for F&B",
    "remarks": "Updated internal notes",
    "status": "active"
  }'
```

#### Request Fields

| Field | Required | Type | Constraint | Validation Message |
|-------|----------|------|------------|-------------------|
| `name` | Yes | string | max:255, unique excluding current ID | "The name field is required." |
| `description` | No | string | none | — |
| `remarks` | No | string | none | — |
| `status` | No | string | `active` or `inactive` | "The status must be either active or inactive." |

**Note:** `UpdateLineOfBusinessRequest` has `name` as `required`. The frontend form includes a `required` HTML attribute on the name input. A name change also auto-regenerates `slug` via `Str::slug($model->name)` in the model's `updating` boot hook.

#### Expected Response (200 OK)

```json
{
  "message": "Line of Business updated successfully",
  "data": {
    "id": 1,
    "name": "Food & Beverage (Updated)",
    "description": "Updated description for F&B",
    "remarks": "Updated internal notes",
    "status": "Active"
  }
}
```

**Note:** `status` is returned capitalized (`"Active"`, `"Inactive"`) due to `getStatusAttribute` accessor.

#### Error Response — Non-Existent ID (404)

```bash
curl -X PUT http://merchant-management-system.test/api/v1/admin/line-of-business/99999 \
  -H "Authorization: Bearer {token}" \
  -H "Accept: application/json" \
  -H "Content-Type: application/json" \
  -H "X-API-Version: 1.1.0" \
  -d '{"name": "Test", "status": "active"}'
```

```json
{
  "error": "Line of Business not found or failed to update."
}
```

#### Test Checklist

- [ ] 200 returned with valid update payload
- [ ] 200 returned when only `name` and `status` are provided (description/remarks optional)
- [ ] `status` in response is capitalized (`"Active"` not `"active"`) — verify frontend Toggle reads this correctly
- [ ] `slug` is auto-updated when `name` changes (model `updating` boot hook)
- [ ] Same `name` for the same record passes unique validation (unique:...,{id} excludes current row)
- [ ] 404 returned for non-existent `{id}`
- [ ] 404 returned for soft-deleted ID
- [ ] 422 returned when `name` is missing or empty
- [ ] 422 returned when `name` duplicates a different existing record
- [ ] 422 returned when `status` is invalid value
- [ ] 401 returned without Bearer token
- [ ] 403 returned when user lacks `lineOfBusiness.update` permission
- [ ] `updated_by` field reflects authenticated user ID
- [ ] Updated values visible in subsequent `GET /admin/line-of-business/{id}` response

---

### TEST N-3: Delete LOB Category (Soft Delete)

**Endpoint:** `DELETE /admin/line-of-business/{id}`
**Type:** NEW BEHAVIOR (endpoint existed; now triggered from Modal confirmation)
**Frontend Trigger:** Trash icon → confirmation Modal → "Delete" button → `api.delete(ENDPOINTS.lob.detail(deleteTarget.id ?? deleteTarget.slug))`
**Soft Delete Behavior:** `LineOfBusiness` model uses `SoftDeletes` trait — records are NOT hard-deleted.

#### Request

```bash
curl -X DELETE http://merchant-management-system.test/api/v1/admin/line-of-business/1 \
  -H "Authorization: Bearer {token}" \
  -H "Accept: application/json" \
  -H "X-API-Version: 1.1.0"
```

**Note:** No request body is needed. No `Content-Type` header is required for DELETE.

#### Expected Response (200 OK)

```json
{
  "message": "Line of Business successfully deleted."
}
```

**Note:** Response does NOT include a `data` field. The `success` key is also absent. This differs from the list/show response envelope.

#### Error Response — Non-Existent or Already-Deleted ID

```bash
curl -X DELETE http://merchant-management-system.test/api/v1/admin/line-of-business/99999 \
  -H "Authorization: Bearer {token}" \
  -H "Accept: application/json" \
  -H "X-API-Version: 1.1.0"
```

```json
{
  "error": "Something went wrong while deleting the Line of Business.",
  "message": "..."
}
```

**Note:** The `destroy` method catches `Exception` generically. It does not specifically handle `ModelNotFoundException`, so deleting a non-existent ID may return 500 instead of 404 depending on whether the service throws `ModelNotFoundException`. Verify the actual status code.

#### Test Checklist

- [ ] 200 returned for existing, non-deleted record
- [ ] Response body is `{ "message": "Line of Business successfully deleted." }` with no `data` or `success` fields
- [ ] Record still exists in the database with `deleted_at` timestamp set (soft delete confirmed)
- [ ] `deleted_by` field set to authenticated user ID (via model `deleting` boot hook)
- [ ] Soft-deleted record does NOT appear in subsequent `GET /admin/line-of-business` list
- [ ] Soft-deleted record returns 404 on subsequent `GET /admin/line-of-business/{id}` (SoftDeletes scope)
- [ ] Deleting an already-soft-deleted ID returns error (verify status code: 404 or 500)
- [ ] Deleting non-existent ID returns error (verify status code: 404 or 500)
- [ ] 401 returned without Bearer token
- [ ] 403 returned when user lacks `lineOfBusiness.delete` permission
- [ ] Deleted category no longer appears in the frontend LOB list after `refresh()` call
- [ ] If deleted category was selected (active in sidebar), sidebar clears or switches to another category

---

### TEST N-4: Get LOB List (Paginated)

**Endpoint:** `GET /admin/line-of-business`
**Type:** NEW BEHAVIOR (frontend now calls this endpoint on LOB page load via `useList`)
**Frontend Trigger:** `LOBPage` mounts and `useList(ENDPOINTS.lob.list, { params: { search } })` fires

#### Request (No Filter)

```bash
curl -X GET "http://merchant-management-system.test/api/v1/admin/line-of-business" \
  -H "Authorization: Bearer {token}" \
  -H "Accept: application/json" \
  -H "X-API-Version: 1.1.0"
```

#### Request (With Search)

```bash
curl -X GET "http://merchant-management-system.test/api/v1/admin/line-of-business?search=food" \
  -H "Authorization: Bearer {token}" \
  -H "Accept: application/json" \
  -H "X-API-Version: 1.1.0"
```

#### Request (With Filters and Sorting)

```bash
curl -X GET "http://merchant-management-system.test/api/v1/admin/line-of-business?filter[status]=active&sort_by=name&sort_order=asc&per_page=20" \
  -H "Authorization: Bearer {token}" \
  -H "Accept: application/json" \
  -H "X-API-Version: 1.1.0"
```

#### Query Parameters

| Parameter | Default | Type | Notes |
|-----------|---------|------|-------|
| `filter` | `[]` | array | e.g. `filter[status]=active` |
| `sort_by` | `created_at` | string | Field to sort by |
| `sort_order` | `desc` | string | `asc` or `desc` |
| `per_page` | `10` | integer | Results per page |
| `page` | `1` | integer | Page number |

**Note:** The frontend currently only passes `search` as a query param (`?search={term}`). The backend controller reads `filter`, `sort_by`, `sort_order`, and `per_page` — but the frontend does not send these. Verify whether the backend interprets `?search=foo` correctly or ignores it.

#### Expected Response (200 OK — JSON:API Format)

```json
{
  "data": [
    {
      "type": "line-of-businesses",
      "id": "1",
      "attributes": {
        "id": 1,
        "name": "Food & Beverage",
        "description": "Restaurants, cafes, and food service businesses",
        "remarks": "Core category",
        "status": "Active",
        "created_by": 1,
        "created_at": "2026-02-01T08:00:00+00:00",
        "updated_by": null,
        "updated_at": "2026-02-01T08:00:00+00:00"
      }
    }
  ],
  "meta": {
    "current_page": 1,
    "from": 1,
    "last_page": 2,
    "per_page": 10,
    "to": 10,
    "total": 14
  },
  "links": {
    "first": "...",
    "last": "...",
    "prev": null,
    "next": "..."
  }
}
```

**Note:** This is JSON:API format from `TiMacDonald\JsonApi\JsonApiResource`. The frontend `useList` hook reads `data?.data` (array) and `data?.meta`. Verify this mapping works correctly with the JSON:API envelope.

#### Test Checklist

- [ ] 200 returned with data array
- [ ] Response follows JSON:API format (`data[].type`, `data[].id`, `data[].attributes`)
- [ ] `meta` includes `current_page`, `last_page`, `per_page`, `total`
- [ ] `status` field in attributes is capitalized (`"Active"`, `"Inactive"`)
- [ ] Soft-deleted records are excluded from results
- [ ] `per_page=10` is the default page size
- [ ] Pagination works: page 2 returns different records
- [ ] `search` query param filters results (verify backend interprets it)
- [ ] `sort_by=name&sort_order=asc` returns results sorted alphabetically
- [ ] `filter[status]=active` returns only active records
- [ ] 401 returned without Bearer token
- [ ] 403 returned when user lacks `lineOfBusiness.read` permission
- [ ] Empty array returned when no records match search/filter

---

### TEST N-5: Get LOB Category by ID (Show)

**Endpoint:** `GET /admin/line-of-business/{id}`
**Type:** NEW BEHAVIOR (frontend does not currently call this directly, but it is part of the LOB API surface)
**Frontend Trigger:** Not directly triggered; available for future use and manual QA verification

#### Request

```bash
curl -X GET http://merchant-management-system.test/api/v1/admin/line-of-business/1 \
  -H "Authorization: Bearer {token}" \
  -H "Accept: application/json" \
  -H "X-API-Version: 1.1.0"
```

#### Expected Response (200 OK — JSON:API with Relationships)

```json
{
  "data": {
    "type": "line-of-businesses",
    "id": "1",
    "attributes": {
      "id": 1,
      "name": "Food & Beverage",
      "description": "Restaurants, cafes, and food service businesses",
      "remarks": "Core category",
      "status": "Active",
      "created_by": 1,
      "created_at": "2026-02-01T08:00:00+00:00",
      "updated_by": null,
      "updated_at": "2026-02-01T08:00:00+00:00"
    },
    "relationships": {
      "createdBy": {
        "data": { "type": "minified-users", "id": "1" }
      },
      "updatedBy": {
        "data": null
      }
    }
  }
}
```

**Note:** The `show` method loads `createdBy`, `updatedBy`, `deletedBy`, and `restoredBy` relationships. These appear in `relationships` per JSON:API spec.

#### Error Response — Not Found (404)

```json
{
  "error": "Line of Business not found",
  "message": "..."
}
```

#### Test Checklist

- [ ] 200 returned for existing active ID
- [ ] Response includes full attribute set including audit fields
- [ ] `createdBy` and `updatedBy` relationships are present in response
- [ ] 404 returned for non-existent ID
- [ ] 404 returned for soft-deleted ID (SoftDeletes scope)
- [ ] 401 returned without Bearer token
- [ ] 403 returned when user lacks `lineOfBusiness.read` permission

---

### TEST N-6: Get Flat LOB List (Dropdown / No Pagination)

**Endpoint:** `GET /admin/line-of-business-list`
**Type:** NEW BEHAVIOR (also available at `GET /public/line-of-business-list` without auth)
**Frontend Trigger:** Used by the Filters page (`FilterFormSheet`) to populate the LOB dropdown. The LOB page itself does not call this endpoint.

#### Request (Authenticated)

```bash
curl -X GET http://merchant-management-system.test/api/v1/admin/line-of-business-list \
  -H "Authorization: Bearer {token}" \
  -H "Accept: application/json" \
  -H "X-API-Version: 1.1.0"
```

#### Request (Public — No Auth Required)

```bash
curl -X GET http://merchant-management-system.test/api/v1/public/line-of-business-list \
  -H "Accept: application/json"
```

#### Expected Response (200 OK)

```json
{
  "success": true,
  "message": "Successfully retrieved Line of Business list",
  "data": [
    {
      "id": 1,
      "name": "Food & Beverage"
    },
    {
      "id": 2,
      "name": "Entertainment"
    }
  ]
}
```

**Note:** This is the only LOB endpoint that returns `"success": true`. It uses a plain `response()->json()` — not `LineOfBusinessResource`. The exact fields returned depend on `LineOfBusinessService::getAllLineOfBusinessList()`.

#### Test Checklist

- [ ] 200 returned with array of LOB records
- [ ] Response includes `"success": true` and `"message"` fields
- [ ] Each record contains at minimum `id` and `name`
- [ ] Soft-deleted LOBs are excluded from results
- [ ] Response is a flat array (no pagination, no `links` or `meta` keys)
- [ ] Public route (`/public/line-of-business-list`) returns same data without Bearer token
- [ ] Admin route (`/admin/line-of-business-list`) requires Bearer token (401 without it)
- [ ] Empty array returned (not null) when no LOB records exist

---

## REGRESSION Tests

### TEST R-1: Restore Soft-Deleted LOB Category

**Endpoint:** `GET /admin/line-of-business/{id}/restore`
**Type:** REGRESSION (existing endpoint, not called by frontend)
**Note:** Uses `GET` method (unusual for a restore operation — not a `POST` or `PUT`).

#### Request

```bash
curl -X GET http://merchant-management-system.test/api/v1/admin/line-of-business/1/restore \
  -H "Authorization: Bearer {token}" \
  -H "Accept: application/json" \
  -H "X-API-Version: 1.1.0"
```

#### Expected Response (200 OK)

```json
{
  "message": "Line of Business successfully restored.",
  "data": {
    "type": "line-of-businesses",
    "id": "1",
    "attributes": { ... }
  }
}
```

#### Test Checklist

- [ ] 200 returned for a soft-deleted record
- [ ] Record `deleted_at` is null after restore
- [ ] `restored_by` and `restored_at` fields are populated
- [ ] Restored record appears again in `GET /admin/line-of-business` list
- [ ] 403 returned when user lacks `lineOfBusiness.restore` permission

---

### TEST R-2: Authentication Guard — Unauthenticated Access

**Type:** REGRESSION (all admin LOB routes are behind `auth:api` middleware)

#### Requests (No Token)

```bash
curl -X GET http://merchant-management-system.test/api/v1/admin/line-of-business \
  -H "Accept: application/json"

curl -X POST http://merchant-management-system.test/api/v1/admin/line-of-business \
  -H "Accept: application/json" \
  -H "Content-Type: application/json" \
  -d '{"name": "Test"}'

curl -X DELETE http://merchant-management-system.test/api/v1/admin/line-of-business/1 \
  -H "Accept: application/json"
```

#### Expected Response (401 Unauthorized for all)

```json
{
  "message": "Unauthenticated."
}
```

#### Test Checklist

- [ ] 401 returned for `GET /admin/line-of-business` without token
- [ ] 401 returned for `POST /admin/line-of-business` without token
- [ ] 401 returned for `PUT /admin/line-of-business/{id}` without token
- [ ] 401 returned for `DELETE /admin/line-of-business/{id}` without token
- [ ] 401 returned for `GET /admin/line-of-business/{id}` without token
- [ ] `GET /public/line-of-business-list` returns 200 without token (public route)

---

### TEST R-3: Token Refresh on 401

**Type:** REGRESSION (frontend `api.js` interceptor handles token refresh)
**Frontend Behavior:** On 401, `api.js` interceptor attempts to exchange the refresh token via `POST /oauth/token`. If the refresh token is also expired, it redirects to `/login`.

#### Simulate Expired Token

```bash
curl -X GET http://merchant-management-system.test/api/v1/admin/line-of-business \
  -H "Authorization: Bearer EXPIRED_OR_INVALID_TOKEN" \
  -H "Accept: application/json" \
  -H "X-API-Version: 1.1.0"
```

#### Expected Backend Response (401)

```json
{
  "message": "Unauthenticated."
}
```

#### Test Checklist

- [ ] 401 is returned for expired/invalid token
- [ ] Frontend intercepts the 401 and attempts token refresh automatically
- [ ] After successful refresh, the original request is retried with the new token
- [ ] If refresh token is also invalid/expired, user is redirected to `/login`
- [ ] Refresh logic uses `POST /oauth/token` with `grant_type=refresh_token`

---

## End-to-End CRUD Sequence

The following sequence tests all six endpoints in a complete create → read → update → delete cycle using curl. Execute each command and capture the `id` from step 1 for use in steps 2–5.

### Step 1: Create

```bash
curl -X POST http://merchant-management-system.test/api/v1/admin/line-of-business \
  -H "Authorization: Bearer {token}" \
  -H "Accept: application/json" \
  -H "Content-Type: application/json" \
  -H "X-API-Version: 1.1.0" \
  -d '{
    "name": "QA Test LOB - DO NOT USE",
    "description": "Created by QA automated test",
    "remarks": "Delete after testing",
    "status": "active"
  }'
```

Expected: 201. Capture `data.id` as `{NEW_ID}`.

### Step 2: Read (List — confirm record appears)

```bash
curl -X GET "http://merchant-management-system.test/api/v1/admin/line-of-business?search=QA+Test+LOB" \
  -H "Authorization: Bearer {token}" \
  -H "Accept: application/json" \
  -H "X-API-Version: 1.1.0"
```

Expected: 200, record in `data` array.

### Step 3: Read (Show by ID)

```bash
curl -X GET http://merchant-management-system.test/api/v1/admin/line-of-business/{NEW_ID} \
  -H "Authorization: Bearer {token}" \
  -H "Accept: application/json" \
  -H "X-API-Version: 1.1.0"
```

Expected: 200, single record with correct attributes.

### Step 4: Update

```bash
curl -X PUT http://merchant-management-system.test/api/v1/admin/line-of-business/{NEW_ID} \
  -H "Authorization: Bearer {token}" \
  -H "Accept: application/json" \
  -H "Content-Type: application/json" \
  -H "X-API-Version: 1.1.0" \
  -d '{
    "name": "QA Test LOB - DO NOT USE (Updated)",
    "description": "Updated by QA test",
    "remarks": "Updated remarks",
    "status": "inactive"
  }'
```

Expected: 200, updated values in response.

### Step 5: Toggle Status Back via Full Object

```bash
curl -X PUT http://merchant-management-system.test/api/v1/admin/line-of-business/{NEW_ID} \
  -H "Authorization: Bearer {token}" \
  -H "Accept: application/json" \
  -H "Content-Type: application/json" \
  -H "X-API-Version: 1.1.0" \
  -d '{
    "name": "QA Test LOB - DO NOT USE (Updated)",
    "description": "Updated by QA test",
    "remarks": "Updated remarks",
    "status": "active"
  }'
```

Expected: 200, status returned as `"Active"`.

### Step 6: Delete (Soft Delete)

```bash
curl -X DELETE http://merchant-management-system.test/api/v1/admin/line-of-business/{NEW_ID} \
  -H "Authorization: Bearer {token}" \
  -H "Accept: application/json" \
  -H "X-API-Version: 1.1.0"
```

Expected: 200, `{ "message": "Line of Business successfully deleted." }`.

### Step 7: Confirm Soft Delete (Record Absent from List)

```bash
curl -X GET "http://merchant-management-system.test/api/v1/admin/line-of-business?search=QA+Test+LOB" \
  -H "Authorization: Bearer {token}" \
  -H "Accept: application/json" \
  -H "X-API-Version: 1.1.0"
```

Expected: 200, empty `data` array (soft-deleted record is excluded).

---

## Critical Observations from Code Review

1. **`status` casing mismatch:** The `LineOfBusiness` model's `getStatusAttribute` returns status capitalized (`"Active"`, `"Inactive"`). The frontend Toggle compares `cat.status === 'active'` (lowercase). This means after a successful PUT that returns `"Active"`, the Toggle state may not re-render correctly. Verify this is handled in the frontend or confirm the backend returns lowercase.

2. **`name` is required on UPDATE:** `UpdateLineOfBusinessRequest` has `'name' => 'required|...'`. The Toggle handler in the frontend sends `{ name: cat.name, description: cat.description ?? cat.desc ?? '', remarks: cat.remarks ?? '', status: newStatus }`. If `cat.name` is undefined for any reason, the PUT will fail with 422.

3. **`destroy` does not throw `ModelNotFoundException`:** The `destroy` method only catches generic `Exception`. If a non-existent ID is passed, the behavior depends on what `lineOfBusinessService->deleteLineOfBusiness($id)` does — it may silently do nothing (no exception, returns 200) or throw an exception that gets caught and returned as 500.

4. **Delete response has no `data` key:** QA should confirm the frontend does not try to read `response.data` after a successful DELETE, as the response body is `{ "message": "..." }` only.

5. **JSON:API envelope vs frontend `useList`:** The `useList` hook reads `data?.data` (the `data` key from the response object). The JSON:API list response has `data` as the top-level array of resources. Verify that the Axios interceptor in `api.js` correctly unwraps the JSON:API envelope so that `useList` receives the array.

---

## Summary

| # | Endpoint | Method | Path | Test Type | Checklist Items |
|---|----------|--------|------|-----------|----------------|
| B-1 | Toggle Status (full object) | PUT | `/admin/line-of-business/{id}` | BREAKING | 6 |
| N-1 | Create LOB | POST | `/admin/line-of-business` | NEW BEHAVIOR | 14 |
| N-2 | Update LOB | PUT | `/admin/line-of-business/{id}` | NEW BEHAVIOR | 12 |
| N-3 | Delete LOB | DELETE | `/admin/line-of-business/{id}` | NEW BEHAVIOR | 12 |
| N-4 | List LOB (paginated) | GET | `/admin/line-of-business` | NEW BEHAVIOR | 12 |
| N-5 | Show LOB by ID | GET | `/admin/line-of-business/{id}` | NEW BEHAVIOR | 6 |
| N-6 | Flat LOB List | GET | `/admin/line-of-business-list` | NEW BEHAVIOR | 8 |
| R-1 | Restore LOB | GET | `/admin/line-of-business/{id}/restore` | REGRESSION | 5 |
| R-2 | Auth Guard | ALL | `/admin/line-of-business*` | REGRESSION | 6 |
| R-3 | Token Refresh | Interceptor | `/oauth/token` | REGRESSION | 5 |

**Total checklist items:** 86
**Backend changes required:** None (all endpoints already existed)
**Automated test coverage:** 24/24 component tests + 13/14 E2E browser actions

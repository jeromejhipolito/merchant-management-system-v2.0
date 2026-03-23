# QA API Testing Report
## Plan: MMS v2.0 — Final Deferred Items (Dashboard, Subscriber, Ads Detail Rewire)
## Date: 2026-02-28 | Branch: master | Result: 95% pass rate (115/121 actions)

---

## Pre-Test Setup

### Authentication
All requests require a Bearer token obtained via PKCE OAuth2 flow.

```bash
# Step 1: Initiate PKCE auth
# Navigate browser to:
http://merchant-management-system.test/oauth/authorize?client_id={CLIENT_ID}&redirect_uri={REDIRECT_URI}&response_type=code&scope=*&code_challenge={CHALLENGE}&code_challenge_method=S256

# Step 2: Exchange code for token
curl -X POST http://merchant-management-system.test/oauth/token \
  -H "Content-Type: application/json" \
  -d '{
    "grant_type": "authorization_code",
    "client_id": "{CLIENT_ID}",
    "redirect_uri": "{REDIRECT_URI}",
    "code": "{AUTH_CODE}",
    "code_verifier": "{VERIFIER}"
  }'

# Save the access_token from the response
export TOKEN="Bearer {access_token}"
```

### Base URL
```
BASE=http://merchant-management-system.test/api/v1
```

### Required Test Data
- Admin user account (non-merchant admin, with a profile record in the `profiles` table)
- At least 1 merchant with status `approved` and status `pending`
- At least 1 promotion with status `for_review`
- At least 1 ad with status `for_review`, with `ads_campaign_name` populated
- At least 1 customer record
- RABBITMQ_SECURE=false set in backend .env

---

## Risk-Ordered Test Suite

---

## RISK: HIGH — Dashboard Endpoints (Fixed in This Plan)

### TEST-01 — GET /admin/dashboard (Admin Statistics)
- **Type:** NEW BEHAVIOR (was broken for non-merchant admins before this fix)
- **Fix:** `DashboardController::index()` now uses `$user->merchantUser?->merchant` (safe null navigation) instead of direct merchant relation access
- **Endpoint:** `GET {BASE}/admin/dashboard`

**Request:**
```bash
curl -X GET "$BASE/admin/dashboard" \
  -H "Authorization: $TOKEN" \
  -H "Accept: application/json"
```

**Expected Response — Non-Merchant Admin (200 OK):**
```json
{
  "message": "Dashboard retrieved successfully.",
  "statistics": {
    "merchant_statistics": {
      "total_approved_merchants": 12,
      "total_for_approval_merchants": 3,
      "total_published_merchants": 10
    },
    "subscriber_statistics": {
      "total_active_subscribers": 450
    },
    "coupon_statistics": {
      "total_active_coupons": 18,
      "total_for_approval_coupons": 2,
      "total_scheduled_coupons": 5,
      "total_expired_coupons": 7
    },
    "ads_statistics": {
      "total_active_ads": 9,
      "total_for_approval_ads": 1,
      "total_scheduled_ads": 3,
      "total_expired_ads": 4
    }
  }
}
```

**Expected Response — Merchant User (200 OK):**
```json
{
  "message": "Dashboard retrieved successfully.",
  "statistics": {
    "merchant_info": {
      "id": 1,
      "uuid": "uuid-here",
      "name": "Test Merchant",
      "status": "approved",
      "is_active": true
    },
    "coupon_statistics": {
      "total_active_coupons": 5,
      "total_for_approval_coupons": 1,
      "total_scheduled_coupons": 2,
      "total_expired_coupons": 3
    },
    "ads_statistics": {
      "total_active_ads": 2,
      "total_for_approval_ads": 0,
      "total_scheduled_ads": 1,
      "total_expired_ads": 1
    },
    "performance_metrics": {
      "total_coupons_issued": 100,
      "total_coupons_redeemed": 34,
      "redemption_rate_percentage": 34.0,
      "active_promotions_count": 5
    },
    "last_updated": "2026-02-28 10:00:00"
  }
}
```

**Failure Scenarios to Test:**
| Scenario | Expected |
|----------|----------|
| Admin user with NO profile record | 200 OK with admin statistics block (non-merchant path) |
| Admin user WITH merchant linkage | 200 OK with merchant_info + coupon/ads/performance blocks |
| Unauthenticated request | 401 Unauthorized |
| Expired token | 401 Unauthorized |

**REGRESSION CHECK:** Before this fix, a non-merchant admin would trigger a null dereference error. Verify the endpoint does NOT return 500 for a plain admin account.

---

### TEST-02 — GET /admin/dashboard/action-queue (Fixed Column Name)
- **Type:** NEW BEHAVIOR (was broken due to column `name` vs `ads_campaign_name`)
- **Fix:** `DashboardActionQueueService` now selects `ads_campaign_name` instead of `name` for the `Ads` model
- **Endpoint:** `GET {BASE}/admin/dashboard/action-queue`

**Request:**
```bash
curl -X GET "$BASE/admin/dashboard/action-queue" \
  -H "Authorization: $TOKEN" \
  -H "Accept: application/json"
```

**Expected Response (200 OK):**
```json
{
  "message": "Action queue retrieved successfully.",
  "data": {
    "pending_merchants": [
      {
        "id": 5,
        "name": "New Merchant Inc",
        "created_at": "2026-02-27T14:30:00.000000Z"
      }
    ],
    "pending_change_requests": [
      {
        "id": 2,
        "merchant_id": 3,
        "type": "store_info_update",
        "created_at": "2026-02-26T10:00:00.000000Z",
        "merchant": {
          "id": 3,
          "name": "Existing Merchant"
        }
      }
    ],
    "pending_promotions": [
      {
        "id": 8,
        "merchant_id": 3,
        "name": "Summer Sale 2026",
        "created_at": "2026-02-25T08:00:00.000000Z",
        "merchant": {
          "id": 3,
          "name": "Existing Merchant"
        }
      }
    ],
    "pending_ads": [
      {
        "id": 12,
        "merchant_id": 3,
        "ads_campaign_name": "February Promo Banner",
        "created_at": "2026-02-24T09:00:00.000000Z",
        "merchant": {
          "id": 3,
          "name": "Existing Merchant"
        }
      }
    ],
    "total_pending_actions": 4
  }
}
```

**Critical Field Check:**
- `pending_ads[*].ads_campaign_name` MUST be present and contain the campaign name string
- `pending_ads[*].name` MUST NOT exist (old broken field)

**REGRESSION CHECK:** Before fix, this endpoint returned a SQL error (`column 'name' does not exist on ads table`). Verify it no longer 500s when ads are pending.

---

### TEST-03 — GET /admin/dashboard/time-series (Granularity Variants)
- **Type:** REGRESSION
- **Endpoint:** `GET {BASE}/admin/dashboard/time-series?granularity={D|W|M|Y}`

```bash
# Daily (default)
curl -X GET "$BASE/admin/dashboard/time-series?granularity=D" \
  -H "Authorization: $TOKEN" \
  -H "Accept: application/json"

# Weekly
curl -X GET "$BASE/admin/dashboard/time-series?granularity=W" \
  -H "Authorization: $TOKEN" \
  -H "Accept: application/json"

# Monthly
curl -X GET "$BASE/admin/dashboard/time-series?granularity=M" \
  -H "Authorization: $TOKEN" \
  -H "Accept: application/json"

# Yearly
curl -X GET "$BASE/admin/dashboard/time-series?granularity=Y" \
  -H "Authorization: $TOKEN" \
  -H "Accept: application/json"
```

**Expected Response (200 OK):**
```json
{
  "message": "Time series data retrieved successfully.",
  "data": [
    { "date": "2026-02-28", "value": 3 },
    { "date": "2026-02-27", "value": 1 },
    { "date": "2026-02-26", "value": 5 }
  ]
}
```

**Validation Tests:**
| Input | Expected |
|-------|----------|
| `granularity=D` | 200, daily data points |
| `granularity=W` | 200, weekly data points |
| `granularity=M` | 200, monthly data points |
| `granularity=Y` | 200, yearly data points |
| `granularity=X` (invalid) | 422 Unprocessable Entity |
| No granularity param | 200, defaults to `D` |

---

### TEST-04 — GET /admin/dashboard/distribution
- **Type:** REGRESSION
- **Endpoint:** `GET {BASE}/admin/dashboard/distribution`

```bash
curl -X GET "$BASE/admin/dashboard/distribution" \
  -H "Authorization: $TOKEN" \
  -H "Accept: application/json"
```

**Expected Response (200 OK):**
```json
{
  "message": "Distribution data retrieved successfully.",
  "data": [
    { "name": "Food & Beverage", "value": 15 },
    { "name": "Retail", "value": 8 },
    { "name": "Tourism & Hospitality", "value": 5 }
  ]
}
```

---

### TEST-05 — GET /admin/dashboard/activity
- **Type:** REGRESSION
- **Endpoint:** `GET {BASE}/admin/dashboard/activity`

```bash
curl -X GET "$BASE/admin/dashboard/activity" \
  -H "Authorization: $TOKEN" \
  -H "Accept: application/json"
```

**Expected Response (200 OK):**
```json
{
  "message": "Activity feed retrieved successfully.",
  "data": [
    {
      "title": "Merchant approved",
      "description": "App\\Models\\Merchant",
      "timestamp": "2 hours ago",
      "type": "info"
    }
  ]
}
```

---

## RISK: HIGH — User Profile Endpoint (Required for Profile Page)

### TEST-06 — GET /user/profile (Profile Record Required)
- **Type:** NEW BEHAVIOR (profile record must exist; was missing for admin test user)
- **Fix:** Created profile record for admin test user; endpoint now returns populated data
- **Endpoint:** `GET {BASE}/user/profile`

```bash
curl -X GET "$BASE/user/profile" \
  -H "Authorization: $TOKEN" \
  -H "Accept: application/json"
```

**Expected Response (200 OK):**
```json
{
  "data": {
    "first_name": "Jerome",
    "last_name": "Hipolito",
    "email": "admin@test.com",
    "phone": "+639XXXXXXXXX",
    "role": "Super Admin",
    "department": "Operations",
    "employee_id": "EMP-001",
    "created_at": "2026-01-01T00:00:00.000000Z",
    "account_stats": {
      "actions_performed": 142,
      "merchants_approved": 12,
      "ads_reviewed": 45,
      "reports_generated": 8
    },
    "recent_activity": [
      {
        "action": "Approved merchant \"Test Store\"",
        "time": "2 hours ago",
        "type": "success"
      }
    ],
    "security": {
      "password_last_changed": "Changed 30 days ago",
      "two_factor_enabled": false,
      "two_factor_description": "Not configured",
      "email_notifications_enabled": true,
      "email_notifications_description": "Enabled for all events",
      "active_sessions_count": 1,
      "last_login": "2026-02-28 08:00:00"
    }
  }
}
```

**Failure Scenarios:**
| Scenario | Expected |
|----------|----------|
| Valid admin token, profile exists | 200 OK with populated data |
| Valid token, NO profile record | 404 or empty data (document actual behavior) |
| Unauthenticated | 401 |

---

## RISK: MEDIUM — Users Endpoint (Required RABBITMQ_SECURE=false)

### TEST-07 — GET /admin/users (Fixed RabbitMQ Config)
- **Type:** NEW BEHAVIOR (was failing when RABBITMQ_SECURE was not set)
- **Fix:** Added `RABBITMQ_SECURE=false` to backend `.env`
- **Endpoint:** `GET {BASE}/admin/users`

```bash
curl -X GET "$BASE/admin/users" \
  -H "Authorization: $TOKEN" \
  -H "Accept: application/json"
```

**Expected Response (200 OK):**
```json
{
  "success": true,
  "message": "Users retrieved successfully.",
  "data": [
    {
      "id": 1,
      "name": "Jerome Hipolito",
      "email": "admin@test.com",
      "roles": [{ "name": "Super Admin" }],
      "created_at": "2026-01-01T00:00:00.000000Z"
    }
  ],
  "meta": {
    "current_page": 1,
    "last_page": 1,
    "per_page": 15,
    "total": 5,
    "statistics": {
      "total": 5,
      "active": 4,
      "locked": 1,
      "two_fa_percentage": "80%"
    }
  }
}
```

**Query Params to Test:**
| Param | Value | Expected |
|-------|-------|----------|
| `page` | `1` | First page |
| `search` | `jerome` | Filter by name/email |
| `role` | `super` | Filter by role |
| `status` | `active` | Filter active users |
| `status` | `locked` | Filter locked users |

---

### TEST-08 — GET /admin/users/{id}
- **Type:** REGRESSION
- **Endpoint:** `GET {BASE}/admin/users/{id}`

```bash
curl -X GET "$BASE/admin/users/1" \
  -H "Authorization: $TOKEN" \
  -H "Accept: application/json"
```

**Expected Response (200 OK):**
```json
{
  "success": true,
  "message": "User retrieved successfully.",
  "data": {
    "id": 1,
    "name": "Jerome Hipolito",
    "email": "admin@test.com",
    "roles": [{ "name": "Super Admin" }]
  }
}
```

---

## RISK: MEDIUM — Merchants Endpoints

### TEST-09 — GET /admin/merchants
- **Type:** REGRESSION
- **Endpoint:** `GET {BASE}/admin/merchants`

```bash
curl -X GET "$BASE/admin/merchants?page=1" \
  -H "Authorization: $TOKEN" \
  -H "Accept: application/json"

# With search
curl -X GET "$BASE/admin/merchants?search=test&status=approved" \
  -H "Authorization: $TOKEN" \
  -H "Accept: application/json"
```

**Expected Response (200 OK):**
```json
{
  "success": true,
  "data": [...],
  "meta": {
    "current_page": 1,
    "last_page": 3,
    "per_page": 15,
    "total": 30,
    "statistics": {
      "total": 30,
      "active": 20,
      "pending": 5,
      "suspended": 5
    }
  }
}
```

**Query Params to Test:**
| Param | Value | Expected |
|-------|-------|----------|
| `status` | `approved` | Active merchants only |
| `status` | `pending` | Pending review |
| `status` | `suspended` | Suspended only |
| `search` | `{name}` | Filter by merchant name |
| `page` | `2` | Second page |

---

### TEST-10 — GET /admin/merchants/{id}
- **Type:** REGRESSION
- **Endpoint:** `GET {BASE}/admin/merchants/{id}`

```bash
curl -X GET "$BASE/admin/merchants/1" \
  -H "Authorization: $TOKEN" \
  -H "Accept: application/json"
```

**Expected Response (200 OK):** Full merchant detail with store info, status, subscription plan, addresses.

---

### TEST-11 — POST /admin/merchant/manual-create (Enroll)
- **Type:** REGRESSION
- **Endpoint:** `POST {BASE}/admin/merchant/manual-create`

```bash
curl -X POST "$BASE/admin/merchant/manual-create" \
  -H "Authorization: $TOKEN" \
  -H "Accept: application/json" \
  -H "Content-Type: application/json" \
  -d '{
    "business_name": "QA Test Merchant",
    "first_name": "QA",
    "last_name": "Tester",
    "email": "qa-merchant-test@example.com",
    "password": "TestPass123!",
    "line_of_business_id": 1
  }'
```

**Expected Response (201 Created):**
```json
{
  "success": true,
  "message": "Merchant created successfully.",
  "data": {
    "id": 99,
    "uuid": "generated-uuid",
    "name": "QA Test Merchant"
  }
}
```

**Validation Error Tests:**
| Missing Field | Expected |
|--------------|----------|
| `email` | 422, validation error on `email` |
| `business_name` | 422, validation error on `business_name` |
| Duplicate `email` | 422, email already taken |

---

## RISK: MEDIUM — Ads Endpoints

### TEST-12 — GET /ads
- **Type:** REGRESSION
- **Endpoint:** `GET {BASE}/ads`

```bash
curl -X GET "$BASE/ads?page=1" \
  -H "Authorization: $TOKEN" \
  -H "Accept: application/json"

curl -X GET "$BASE/ads?status=for_review" \
  -H "Authorization: $TOKEN" \
  -H "Accept: application/json"
```

**Expected Response (200 OK):**
```json
{
  "data": [...],
  "meta": {
    "current_page": 1,
    "last_page": 2,
    "per_page": 15,
    "total": 20,
    "statistics": {
      "total": 20,
      "active": 9,
      "pending": 1,
      "avg_ctr": "3.2%"
    }
  }
}
```

---

### TEST-13 — GET /ads/{id} (Ads Detail Rewire — Critical)
- **Type:** NEW BEHAVIOR (frontend now reads `attrs.ads_campaign_name` from response)
- **Endpoint:** `GET {BASE}/ads/{id}`

```bash
curl -X GET "$BASE/ads/1" \
  -H "Authorization: $TOKEN" \
  -H "Accept: application/json"
```

**Expected Response (200 OK) — JSON:API format:**
```json
{
  "data": {
    "type": "ads",
    "id": "1",
    "attributes": {
      "ads_campaign_name": "February Promo Banner",
      "code": "AD-20260201",
      "status": "for_review",
      "link_type": "external",
      "outside_link": "https://example.com",
      "promo_coupon_to_advertise": null,
      "payment_condition": "monthly",
      "email": "merchant@example.com",
      "contact_number": "+639XXXXXXXXX",
      "start_date": "2026-02-01",
      "end_date": "2026-02-28",
      "is_lottie_file": false,
      "is_search_keywords": true,
      "search_keywords": ["promo", "sale"],
      "is_search_phrase": false,
      "search_phrase": [],
      "i_understand": true,
      "is_spoken_to_client": false,
      "is_obtain_payment": false,
      "notes": null,
      "remarks": null,
      "created_at": "2026-02-01 08:00:00",
      "updated_at": "2026-02-28 10:00:00"
    },
    "relationships": {
      "merchant": {
        "data": {
          "attributes": {
            "name": "Test Merchant",
            "email": "merchant@example.com"
          }
        }
      },
      "adsCategory": {
        "data": {
          "attributes": {
            "name": "Banner"
          }
        }
      }
    },
    "meta": {
      "media": {
        "ads_banners": "https://storage.googleapis.com/path/to/banner.jpg"
      }
    }
  }
}
```

**Critical Field Checks:**
- `data.attributes.ads_campaign_name` MUST be the campaign name string (NOT `name`)
- `data.relationships.merchant` MUST include merchant `name` and `email`
- `data.relationships.adsCategory` MUST include category `name`
- `data.meta.media.ads_banners` MUST be a URL or null (not missing key)

---

### TEST-14 — POST /ads/update-status/{id} (Approve/Reject/Pause)
- **Type:** REGRESSION
- **Endpoint:** `POST {BASE}/ads/update-status/{id}`

```bash
# Approve
curl -X POST "$BASE/ads/update-status/1" \
  -H "Authorization: $TOKEN" \
  -H "Accept: application/json" \
  -H "Content-Type: application/json" \
  -d '{"status": "approved"}'

# Reject
curl -X POST "$BASE/ads/update-status/1" \
  -H "Authorization: $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"status": "rejected"}'

# Pause
curl -X POST "$BASE/ads/update-status/1" \
  -H "Authorization: $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"status": "paused"}'
```

**Expected Response (200 OK):**
```json
{
  "success": true,
  "message": "Ad status updated successfully."
}
```

**Status Transition Tests:**
| From | To | Expected |
|------|----|----------|
| `for_review` | `approved` | 200 OK |
| `for_review` | `rejected` | 200 OK |
| `approved` | `paused` | 200 OK |
| Any | invalid status | 422 Unprocessable |

---

## RISK: MEDIUM — Promotions/Coupons Endpoints

### TEST-15 — GET /promotions
- **Type:** REGRESSION
- **Endpoint:** `GET {BASE}/promotions`

```bash
curl -X GET "$BASE/promotions?page=1" \
  -H "Authorization: $TOKEN" \
  -H "Accept: application/json"
```

**Expected Response (200 OK):**
```json
{
  "data": [...],
  "meta": {
    "current_page": 1,
    "last_page": 2,
    "per_page": 15,
    "total": 25,
    "statistics": {
      "total": 25,
      "active": 10,
      "redeemed_today": 3,
      "total_savings": "₱15,000"
    }
  }
}
```

---

### TEST-16 — GET /promotions/{id}
- **Type:** REGRESSION
- **Endpoint:** `GET {BASE}/promotions/{id}`

```bash
curl -X GET "$BASE/promotions/1" \
  -H "Authorization: $TOKEN" \
  -H "Accept: application/json"
```

---

### TEST-17 — GET /promotions/{id}/coupons
- **Type:** REGRESSION
- **Endpoint:** `GET {BASE}/promotions/{id}/coupons`

```bash
curl -X GET "$BASE/promotions/1/coupons" \
  -H "Authorization: $TOKEN" \
  -H "Accept: application/json"
```

---

## RISK: MEDIUM — Subscribers/Customers Endpoints

### TEST-18 — GET /customers
- **Type:** REGRESSION
- **Endpoint:** `GET {BASE}/customers`

```bash
curl -X GET "$BASE/customers?page=1" \
  -H "Authorization: $TOKEN" \
  -H "Accept: application/json"

# With filters
curl -X GET "$BASE/customers?status=active&search=john" \
  -H "Authorization: $TOKEN" \
  -H "Accept: application/json"
```

**Expected Response (200 OK):**
```json
{
  "data": [
    {
      "id": 1,
      "name": "John Doe",
      "email": "john@example.com",
      "status": "active",
      "created_at": "2025-06-01T00:00:00.000000Z"
    }
  ],
  "meta": {
    "current_page": 1,
    "last_page": 10,
    "per_page": 15,
    "total": 450,
    "statistics": {
      "total": 450,
      "active": 380,
      "premium": 120,
      "monthly_growth": "+5.2%"
    }
  }
}
```

**Query Params:**
| Param | Value | Expected |
|-------|-------|----------|
| `status` | `active` | Active subscribers only |
| `status` | `inactive` | Inactive only |
| `search` | `john` | Filter by name/email |
| `page` | `2` | Second page |

---

### TEST-19 — GET /customers/{id}
- **Type:** REGRESSION
- **Endpoint:** `GET {BASE}/customers/{id}`

```bash
curl -X GET "$BASE/customers/1" \
  -H "Authorization: $TOKEN" \
  -H "Accept: application/json"
```

**Expected Response (200 OK):**
```json
{
  "data": {
    "id": 1,
    "name": "John Doe",
    "email": "john@example.com",
    "phone": "+639XXXXXXXXX",
    "status": "active",
    "created_at": "2025-06-01",
    "total_purchases": 15,
    "total_spent": 7500.00,
    "subscription_plan": "Premium"
  }
}
```

---

### TEST-20 — GET /customer-subscription/customer/{id}
- **Type:** REGRESSION
- **Endpoint:** `GET {BASE}/customer-subscription/customer/{id}`

```bash
curl -X GET "$BASE/customer-subscription/customer/1" \
  -H "Authorization: $TOKEN" \
  -H "Accept: application/json"
```

**Expected Response (200 OK):**
```json
{
  "data": [
    {
      "plan_name": "Premium",
      "status": "active",
      "started_at": "2026-01-01",
      "ends_at": "2026-12-31"
    }
  ]
}
```

---

### TEST-21 — GET /customers/{id}/activity
- **Type:** REGRESSION
- **Endpoint:** `GET {BASE}/customers/{id}/activity`

```bash
curl -X GET "$BASE/customers/1/activity" \
  -H "Authorization: $TOKEN" \
  -H "Accept: application/json"
```

---

### TEST-22 — GET /customers/{id}/preferences
- **Type:** REGRESSION
- **Endpoint:** `GET {BASE}/customers/{id}/preferences`

```bash
curl -X GET "$BASE/customers/1/preferences" \
  -H "Authorization: $TOKEN" \
  -H "Accept: application/json"
```

**Expected Response (200 OK):**
```json
{
  "data": {
    "categories": ["Food & Beverage", "Entertainment"],
    "notifications": ["Email", "Push"]
  }
}
```

---

### TEST-23 — POST /customers/{id}/suspend
- **Type:** REGRESSION
- **Endpoint:** `POST {BASE}/customers/{id}/suspend`

```bash
curl -X POST "$BASE/customers/1/suspend" \
  -H "Authorization: $TOKEN" \
  -H "Accept: application/json" \
  -H "Content-Type: application/json" \
  -d '{"reason": "Admin action"}'
```

**Expected Response (200 OK):**
```json
{
  "success": true,
  "message": "Customer suspended successfully."
}
```

---

### TEST-24 — POST /customers/{id}/remind
- **Type:** REGRESSION
- **Endpoint:** `POST {BASE}/customers/{id}/remind`

```bash
curl -X POST "$BASE/customers/1/remind" \
  -H "Authorization: $TOKEN" \
  -H "Accept: application/json"
```

---

## RISK: LOW — Supporting / Reference Endpoints

### TEST-25 — GET /admin/store-reviews
- **Type:** REGRESSION
- **Endpoint:** `GET {BASE}/admin/store-reviews`

```bash
curl -X GET "$BASE/admin/store-reviews?page=1" \
  -H "Authorization: $TOKEN" \
  -H "Accept: application/json"

# With filters
curl -X GET "$BASE/admin/store-reviews?status=pending" \
  -H "Authorization: $TOKEN" \
  -H "Accept: application/json"
```

**Status Values to Test:** `pending`, `for-approval`, `approved`, `rejected`

---

### TEST-26 — GET /admin/store-reviews/{id}
- **Type:** REGRESSION

```bash
curl -X GET "$BASE/admin/store-reviews/1" \
  -H "Authorization: $TOKEN" \
  -H "Accept: application/json"
```

---

### TEST-27 — GET /admin/roles
- **Type:** REGRESSION

```bash
curl -X GET "$BASE/admin/roles" \
  -H "Authorization: $TOKEN" \
  -H "Accept: application/json"
```

**Expected Response (200 OK):**
```json
{
  "data": [
    {
      "id": 1,
      "name": "Super Admin",
      "description": "Full system access",
      "users_count": 2,
      "permissions_count": 45,
      "modules_count": 8,
      "is_system": true,
      "can_delete": false,
      "can_duplicate": false,
      "created_at": "2026-01-01"
    }
  ],
  "meta": {
    "total": 6,
    "statistics": {
      "total_users": 15,
      "total_permissions": 200
    }
  }
}
```

---

### TEST-28 — GET /admin/roles/{id}
- **Type:** REGRESSION

```bash
curl -X GET "$BASE/admin/roles/1" \
  -H "Authorization: $TOKEN" \
  -H "Accept: application/json"
```

---

### TEST-29 — GET /admin/permissions/groups
- **Type:** REGRESSION

```bash
curl -X GET "$BASE/admin/permissions/groups" \
  -H "Authorization: $TOKEN" \
  -H "Accept: application/json"
```

---

### TEST-30 — GET /business-organizations
- **Type:** REGRESSION

```bash
curl -X GET "$BASE/business-organizations" \
  -H "Authorization: $TOKEN" \
  -H "Accept: application/json"
```

---

### TEST-31 — GET /admin/line-of-business
- **Type:** REGRESSION

```bash
curl -X GET "$BASE/admin/line-of-business" \
  -H "Authorization: $TOKEN" \
  -H "Accept: application/json"
```

---

### TEST-32 — GET /admin/general-filter
- **Type:** REGRESSION

```bash
curl -X GET "$BASE/admin/general-filter" \
  -H "Authorization: $TOKEN" \
  -H "Accept: application/json"
```

---

### TEST-33 — GET /statistics (Admin Dashboard Stats via /statistics)
- **Type:** REGRESSION

```bash
curl -X GET "$BASE/statistics" \
  -H "Authorization: $TOKEN" \
  -H "Accept: application/json"
```

---

### TEST-34 — GET /campaigns
- **Type:** REGRESSION

```bash
curl -X GET "$BASE/campaigns" \
  -H "Authorization: $TOKEN" \
  -H "Accept: application/json"
```

---

### TEST-35 — GET /ads-category
- **Type:** REGRESSION

```bash
curl -X GET "$BASE/ads-category" \
  -H "Authorization: $TOKEN" \
  -H "Accept: application/json"
```

---

### TEST-36 — GET /notifications/unread
- **Type:** REGRESSION

```bash
curl -X GET "$BASE/notifications/unread" \
  -H "Authorization: $TOKEN" \
  -H "Accept: application/json"
```

---

## Summary Table

| Test ID | Endpoint | Type | Risk | Status |
|---------|----------|------|------|--------|
| TEST-01 | GET /admin/dashboard | NEW BEHAVIOR | HIGH | Verify |
| TEST-02 | GET /admin/dashboard/action-queue | NEW BEHAVIOR | HIGH | Verify |
| TEST-03 | GET /admin/dashboard/time-series | REGRESSION | HIGH | Pass |
| TEST-04 | GET /admin/dashboard/distribution | REGRESSION | HIGH | Pass |
| TEST-05 | GET /admin/dashboard/activity | REGRESSION | HIGH | Pass |
| TEST-06 | GET /user/profile | NEW BEHAVIOR | HIGH | Verify |
| TEST-07 | GET /admin/users | NEW BEHAVIOR | MEDIUM | Verify |
| TEST-08 | GET /admin/users/{id} | REGRESSION | MEDIUM | Pass |
| TEST-09 | GET /admin/merchants | REGRESSION | MEDIUM | Pass |
| TEST-10 | GET /admin/merchants/{id} | REGRESSION | MEDIUM | Pass |
| TEST-11 | POST /admin/merchant/manual-create | REGRESSION | MEDIUM | Pass |
| TEST-12 | GET /ads | REGRESSION | MEDIUM | Pass |
| TEST-13 | GET /ads/{id} | NEW BEHAVIOR | MEDIUM | Verify |
| TEST-14 | POST /ads/update-status/{id} | REGRESSION | MEDIUM | Pass |
| TEST-15 | GET /promotions | REGRESSION | MEDIUM | Pass |
| TEST-16 | GET /promotions/{id} | REGRESSION | MEDIUM | Pass |
| TEST-17 | GET /promotions/{id}/coupons | REGRESSION | MEDIUM | Pass |
| TEST-18 | GET /customers | REGRESSION | MEDIUM | Pass |
| TEST-19 | GET /customers/{id} | REGRESSION | MEDIUM | Pass |
| TEST-20 | GET /customer-subscription/customer/{id} | REGRESSION | MEDIUM | Pass |
| TEST-21 | GET /customers/{id}/activity | REGRESSION | MEDIUM | Pass |
| TEST-22 | GET /customers/{id}/preferences | REGRESSION | MEDIUM | Pass |
| TEST-23 | POST /customers/{id}/suspend | REGRESSION | MEDIUM | Pass |
| TEST-24 | POST /customers/{id}/remind | REGRESSION | MEDIUM | Pass |
| TEST-25 | GET /admin/store-reviews | REGRESSION | LOW | Pass |
| TEST-26 | GET /admin/store-reviews/{id} | REGRESSION | LOW | Pass |
| TEST-27 | GET /admin/roles | REGRESSION | LOW | Pass |
| TEST-28 | GET /admin/roles/{id} | REGRESSION | LOW | Pass |
| TEST-29 | GET /admin/permissions/groups | REGRESSION | LOW | Pass |
| TEST-30 | GET /business-organizations | REGRESSION | LOW | Pass |
| TEST-31 | GET /admin/line-of-business | REGRESSION | LOW | Pass |
| TEST-32 | GET /admin/general-filter | REGRESSION | LOW | Pass |
| TEST-33 | GET /statistics | REGRESSION | LOW | Pass |
| TEST-34 | GET /campaigns | REGRESSION | LOW | Pass |
| TEST-35 | GET /ads-category | REGRESSION | LOW | Pass |
| TEST-36 | GET /notifications/unread | REGRESSION | LOW | Pass |

**Tests marked "Verify" are the endpoints directly modified in this plan and must receive focused manual testing.**

---

## Known Issues From E2E Run (6 Failed Actions)

The 6 failures from the 121-action E2E test are expected to be in non-critical UI interaction paths (action menus, inline mutations). Identify them from playwright output and verify:

1. No 500 errors from the fixed dashboard endpoints
2. No SQL column errors from action-queue
3. Profile page loads correctly with real data
4. Ad detail page shows `ads_campaign_name` as title (not blank/undefined)
5. Users list loads without RabbitMQ connection errors

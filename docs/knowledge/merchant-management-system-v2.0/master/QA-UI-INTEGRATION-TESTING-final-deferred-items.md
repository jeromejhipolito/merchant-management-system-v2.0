# QA UI Integration Testing Report
## Plan: MMS v2.0 — Final Deferred Items (Dashboard, Subscriber, Ads Detail Rewire)
## Date: 2026-02-28 | Branch: master | App: localhost:3000

---

## Pre-Test Requirements

### Environment
- Frontend: `http://localhost:3000` (Next.js dev server running)
- Backend: `http://merchant-management-system.test` (Laravel Herd running)
- RABBITMQ_SECURE=false set in backend `.env`

### Test Accounts
| Account Type | Credentials | Purpose |
|---|---|---|
| Admin (non-merchant) | jerome@betrnk-junket.com / ask admin | Dashboard admin view, Users, Roles |
| Merchant-linked admin | (if available) | Dashboard merchant view |

### Test Data Requirements
- At least 5 merchants (mixed statuses: approved, pending, suspended)
- At least 3 ads (at least 1 with status `for_review`, with valid `ads_campaign_name`)
- At least 3 promotions/coupons (mixed statuses)
- At least 5 customers/subscribers
- At least 1 store review submission (status: pending)
- Profile record exists for the admin test user

### Browser Setup
- Browser: Chrome (latest)
- Viewport: 1440x900 (desktop default), also verify 1280x800
- Clear browser cache and localStorage before each session

---

## Flow 1: Authentication

### FLOW-01 — Login and OAuth Redirect
**Route:** `/login` → `/` (redirect to dashboard after auth)

**Steps:**
1. Navigate to `http://localhost:3000/login`
2. Verify the login page renders without console errors
3. Click the "Sign In with MMS" / OAuth button
4. Complete OAuth flow (redirected to `http://merchant-management-system.test/oauth/authorize`)
5. Grant access
6. Verify redirect back to `http://localhost:3000/auth/callback`
7. Verify redirect to dashboard (`/` or `/dashboard`)

**What to Check:**
- Login page renders correctly with no JavaScript errors
- OAuth redirect preserves the PKCE verifier in session/cookie
- After callback, auth token is stored and subsequent API calls succeed
- Navigation sidebar renders with user name and role

---

## Flow 2: Dashboard (Admin View) — CRITICAL — This Plan Fixed It

### FLOW-02 — Admin Dashboard Loads Without Error
**Route:** `/` or `/dashboard`
**API Calls:** `GET /statistics`, `GET /admin/dashboard/action-queue`, `GET /admin/dashboard/time-series?granularity=D`, `GET /admin/dashboard/distribution`, `GET /admin/dashboard/activity`

**Steps:**
1. Log in as non-merchant admin
2. Navigate to `http://localhost:3000/` (root redirects to dashboard)
3. Wait for page to fully load (all API calls complete)

**What to Check:**
- [ ] Page title shows "Dashboard" in header
- [ ] Subtitle shows current date in "Good morning — {Day}, {Date}" format
- [ ] KPI Cards section (4 cards in a row) renders:
  - "Active Merchants" card shows a number (not `--`)
  - "Total Subscribers" card shows a number (not `--`)
  - "Active Coupons" card shows a number (not `--`)
  - "Active Ads" card shows a number (not `--`)
- [ ] Sparkline charts inside KPI cards render (or show flat lines if no data)
- [ ] Trend labels below KPI values show (e.g., "3 pending", "5 for review")
- [ ] Line chart "Merchant Registrations" panel renders without blank/error state
- [ ] Donut chart "Merchant Distribution" renders with LOB labels
- [ ] Action Queue panel: shows action items OR "All caught up!" if empty
  - If items exist: each row shows priority badge, label, and count
  - `ads_campaign_name` is displayed as the label (NOT blank)
- [ ] Recent Activity panel renders with timeline items (or empty state)
- [ ] No console errors (open DevTools > Console)
- [ ] No 500 responses in DevTools > Network tab

**REGRESSION CHECK (Critical Fix):** Before this plan, the admin dashboard returned 500 for non-merchant admins. The page must now load successfully for the admin test account.

---

### FLOW-03 — Dashboard Time-Series Tab Switching
**Route:** `/dashboard`

**Steps:**
1. On the dashboard, locate the "Merchant Registrations" line chart
2. Click the "D" (Daily) tab — verify chart updates
3. Click the "W" (Weekly) tab — verify chart updates
4. Click the "M" (Monthly) tab — verify chart updates
5. Click the "Y" (Yearly) tab — verify chart updates

**What to Check:**
- [ ] Each tab click triggers a new API call to `/admin/dashboard/time-series?granularity={D|W|M|Y}`
- [ ] Chart data refreshes after each tab change
- [ ] Active tab is visually highlighted
- [ ] No JavaScript errors during tab switching

---

## Flow 3: Merchant Dashboard (Merchant-Linked User View)

### FLOW-04 — Merchant Dashboard KPIs
**Route:** `/merchant-dashboard`
**API Calls:** `GET /statistics`, `GET /merchant/promotions`, `GET /merchant/ads`, `GET /merchant/store-reviews`, `GET /merchant/calendar-events`

**Steps:**
1. If a merchant-linked user account is available, log in as that user
2. Navigate to `http://localhost:3000/merchant-dashboard`
3. Wait for all data to load

**What to Check:**
- [ ] Page header shows "Welcome back, {first_name}"
- [ ] Subtitle shows current date
- [ ] 4 KPI cards render:
  - "Active Coupons" — shows real count
  - "Active Ads" — shows real count
  - "Coupons Redeemed" — shows real count
  - "Active Promotions" — shows real count
- [ ] "Recent Promotions" table shows promotions with: Name, Code, Status badge, Expiry date
- [ ] "Active Ads" accordion section: shows ad items expandable OR "No ads running"
- [ ] Calendar widget renders at bottom of page
- [ ] No `--` placeholders remaining from static data removal

---

## Flow 4: Merchants Management

### FLOW-05 — Merchants List Page
**Route:** `/merchants`
**API Call:** `GET /admin/merchants`

**Steps:**
1. Navigate to `http://localhost:3000/merchants`
2. Wait for data table to load

**What to Check:**
- [ ] Page header: "Merchant Management" with "Enroll Merchant" action button
- [ ] KPI Strip shows 4 metrics: Total Merchants, Active, Pending Review, Suspended
- [ ] DataTable renders with columns: Merchant (avatar + name + ID), Category, Stores, Status, Subscription, Revenue (MTD), Joined Date, Actions
- [ ] Status badges render correctly for each row
- [ ] Filter bar is visible with:
  - Search input placeholder "Search by name or ID..."
  - Status tabs: All, Active, Pending, Suspended
  - Category dropdown
  - Date range dropdown
- [ ] Pagination shows at bottom with page numbers and total count

**Filter Tests:**
| Action | Expected |
|--------|----------|
| Click "Active" tab | Table re-fetches with `status=active` param, shows only active merchants |
| Click "Pending" tab | Table shows pending merchants |
| Click "Suspended" tab | Table shows suspended merchants |
| Type in search box | Table re-fetches with `search={term}` after input |
| Click "All" tab | All merchants return |

**Pagination Tests:**
| Action | Expected |
|--------|----------|
| Click page 2 | Table fetches page 2 |
| Click next arrow | Increments page |
| Click prev arrow (on page 2+) | Decrements page |

**Row Click:**
- Click any merchant row → navigates to `/merchants/{id}`

---

### FLOW-06 — Merchant Detail Page
**Route:** `/merchants/{id}`
**API Call:** `GET /admin/merchants/{id}`, `GET /admin/merchants/store-info/{id}`

**Steps:**
1. From merchant list, click on a merchant row
2. Verify navigation to `/merchants/{id}`

**What to Check:**
- [ ] Page loads without 404 or crash
- [ ] Merchant name displays in header
- [ ] Status badge shows correct status
- [ ] Store information, address, contact details render
- [ ] No static/hardcoded data visible (check for dummy names like "Test Merchant" when real data exists)

---

### FLOW-07 — Enroll Merchant Form
**Route:** `/merchants/enroll`
**API Call:** `POST /admin/merchant/manual-create`

**Steps:**
1. Navigate to `http://localhost:3000/merchants`
2. Click "Enroll Merchant" button
3. Verify redirect to `/merchants/enroll`

**What to Check:**
- [ ] Form renders correctly with 3 sections:
  - General Information: Business Name, Branch Name, Registration No., Category/LOB
  - Account Information: First Name, Last Name, Email, Phone, Password (auto-generated)
  - Location & Contact: Country, City, Postal Code, Landmark, Address, Store Email, Store Phone
- [ ] Password field shows auto-generated value (read-only with show/hide toggle)
- [ ] Regenerate password button works (generates new password)
- [ ] All Input components accept focus and keyboard input (React.forwardRef fix applied)
- [ ] "Back to Merchants" link navigates back
- [ ] "Save Merchant" button submits form
- [ ] "Cancel" button goes back

**Form Validation Tests:**
| Action | Expected |
|--------|----------|
| Submit with empty Business Name | Validation error shows inline |
| Submit with empty Email | Validation error on email field |
| Submit with invalid email format | Email format validation error |
| Submit complete valid form | Success state, possible redirect to merchant detail |

---

## Flow 5: Ads Management — CRITICAL — Ads Detail Rewired

### FLOW-08 — Ads List Page
**Route:** `/ads`
**API Call:** `GET /ads`

**Steps:**
1. Navigate to `http://localhost:3000/ads`

**What to Check:**
- [ ] Page header: "Ads Management" with "Create Ad" button
- [ ] KPI Strip: Total Ads, Active, Pending Review, Avg CTR
- [ ] DataTable columns: Ad Creative (thumbnail + title + ID), Merchant, Placement badge, Duration, Impressions, Clicks, CTR (color-coded), Status badge, Actions
- [ ] Filter bar: Status tabs (All, Active, Pending, Rejected, Expired), Placement dropdown, Merchant dropdown, Search
- [ ] Rows are clickable, navigate to `/ads/{id}`

**Filter Tests:**
| Action | Expected |
|--------|----------|
| Click "Pending" tab | Shows only `for_review`/`pending` ads |
| Click "Active" tab | Shows running ads |
| Click "Rejected" tab | Shows rejected ads |
| Type in search box | Filters by ad title |

---

### FLOW-09 — Ad Detail Page (CRITICAL — Column Name Fix)
**Route:** `/ads/{id}`
**API Call:** `GET /ads/{id}`

**Steps:**
1. From the ads list, click on an ad row (especially one with status `for_review`)
2. Navigate to `/ads/{id}`
3. Wait for page to fully load

**What to Check:**
- [ ] Page title (`<h1>`) shows the campaign name from `attrs.ads_campaign_name` (NOT blank/undefined/"Untitled Ad")
- [ ] "Back to Ads & Promotions" link at top works
- [ ] Status badge visible next to title
- [ ] Category chip renders (if category assigned)
- [ ] ID code shows (e.g., "ID: AD-20260201")
- [ ] Merchant name shows in subtitle

**Ad Creative Preview Card:**
- [ ] Banner image renders (or "No creative uploaded" placeholder)
- [ ] Type label: "Lottie" or "Image"
- [ ] Link Type label shows

**Ad Details Card (grid layout):**
- [ ] Campaign Name field — matches the `<h1>` title
- [ ] Ad Code field — unique identifier
- [ ] Link Type, Target URL, Promo/Coupon, Payment Condition
- [ ] Contact Email, Contact Number
- [ ] Campaign Start, Campaign End

**Targeting Card (shows if keywords/phrases exist):**
- [ ] Search Keywords chips render
- [ ] Search Phrases chips render

**Schedule Card (right column):**
- [ ] Start Date, End Date, Payment Condition listed

**Merchant Card (right column):**
- [ ] Merchant name and initials avatar shows

**Admin Notes & Remarks Card:**
- [ ] Notes section (yellow bg) if notes exist
- [ ] Remarks section (neutral bg) if remarks exist
- [ ] "No notes or remarks" message if both null

**Checklist Card:**
- [ ] "I Understand Terms" checkbox state (checked/unchecked)
- [ ] "Spoken to Client" checkbox state
- [ ] "Payment Obtained" checkbox state

**Audit Card:**
- [ ] Created date
- [ ] Updated date

**Action Buttons:**
- [ ] "Approve" button (green) — click and verify status changes to approved
- [ ] "Reject" button (red border) — click and verify status changes to rejected
- [ ] "Pause" button (amber) — click and verify status changes to paused
- [ ] "Edit" button (outline) — opens edit form or shows outline state

---

### FLOW-10 — Create Ad Page
**Route:** `/ads/create`

**Steps:**
1. From ads list, click "Create Ad" button
2. Navigate to `/ads/create`

**What to Check:**
- [ ] Form renders without errors
- [ ] All Input components accept keyboard input (forwardRef fix)
- [ ] Form sections present as expected
- [ ] Submit triggers API call

---

## Flow 6: Campaigns

### FLOW-11 — Campaigns List Page
**Route:** `/campaigns`
**API Call:** `GET /campaigns`

**Steps:**
1. Navigate to `http://localhost:3000/campaigns`

**What to Check:**
- [ ] Page loads with data table
- [ ] No static/mock data visible
- [ ] Real campaign records from API appear
- [ ] Pagination works

---

### FLOW-12 — Campaign Detail
**Route:** `/campaigns/{id}`

**Steps:**
1. Click on a campaign from the list

**What to Check:**
- [ ] Detail page loads
- [ ] Campaign name, status, performance data renders from API

---

## Flow 7: Coupons Management

### FLOW-13 — Coupons List Page
**Route:** `/coupons`
**API Call:** `GET /promotions`

**Steps:**
1. Navigate to `http://localhost:3000/coupons`

**What to Check:**
- [ ] Page header: "Coupon Management" with "Scan QR" and "Create Coupon" buttons
- [ ] KPI Strip: Total Coupons, Active, Redeemed Today, Total Savings
- [ ] DataTable columns: Coupon (code chip + title), Type badge, Discount value, Merchant, Usage progress bar, Valid Period, Status, Actions
- [ ] Filter tabs: All, Active, Scheduled, Expired, Draft
- [ ] Search box accepts input

**QR Scanner Test:**
- [ ] Click "Scan QR" button — modal opens (QRScannerModal)
- [ ] Close button works
- [ ] If scanning not available (non-mobile), verify graceful fallback

**Filter Tests:**
| Tab | Expected |
|-----|----------|
| Active | Only active/running promotions |
| Scheduled | Only scheduled promotions |
| Expired | Only expired promotions |
| Draft | Only draft promotions |

**Row Click:** navigates to `/coupons/{id}`

---

### FLOW-14 — Coupon/Promotion Detail
**Route:** `/coupons/{id}`

**Steps:**
1. Click on any coupon row
2. Navigate to `/coupons/{id}`

**What to Check:**
- [ ] Page loads with promotion detail
- [ ] Coupon codes table renders if coupons exist under this promotion
- [ ] Status badge correct

---

### FLOW-15 — Create Promotion
**Route:** `/coupons/create-promotion`

**Steps:**
1. From coupons page, click "Create Coupon" button

**What to Check:**
- [ ] Form loads at `/coupons/create-promotion`
- [ ] All form inputs functional (forwardRef fix applied)

---

## Flow 8: Subscribers (B-Ticket Customers)

### FLOW-16 — Subscribers List Page
**Route:** `/subscribers`
**API Call:** `GET /customers`

**Steps:**
1. Navigate to `http://localhost:3000/subscribers`

**What to Check:**
- [ ] Page header: "B-Ticket Subscribers" with "Export CSV" and "Send Notification" buttons
- [ ] KPI Strip: Total Subscribers, Active, Premium Subscribers, Monthly Growth — all show real values from `meta.statistics`
- [ ] DataTable columns: Subscriber (avatar gradient + initials + name + email), Plan chip, Status badge, Joined date, Last Active (green if recent), Tickets Purchased, Total Spent, Actions
- [ ] Plan chips render: Free (neutral), Premium (amber gradient with star icon), Enterprise (purple gradient with layers icon)
- [ ] Filter bar: Status tabs (All, Active, Inactive), Plan dropdown, Date Joined dropdown
- [ ] Search by name or email works

**KPI Data Verification:**
- [ ] "Total Subscribers" value matches `meta.statistics.total` from API
- [ ] "Active" value matches `meta.statistics.active`
- [ ] "Premium Subscribers" value matches `meta.statistics.premium`
- [ ] "Monthly Growth" value matches `meta.statistics.monthly_growth`

**Filter Tests:**
| Action | Expected |
|--------|----------|
| Click "Active" tab | Fetches with `status=active`, table updates |
| Click "Inactive" tab | Fetches with `status=inactive` |
| Search "john" | Fetches with `search=john` |
| Click "All" tab | All subscribers return |

**Pagination:**
- [ ] Page numbers visible
- [ ] Clicking page 2 fetches next page
- [ ] `per_page` and `total` display correctly

**Row Click:** navigates to `/subscribers/{id}`

---

### FLOW-17 — Subscriber Detail Page
**Route:** `/subscribers/{id}`
**API Calls:** `GET /customers/{id}`, `GET /customers/{id}/activity`, `GET /customers/{id}/preferences`, `GET /customer-subscription/customer/{id}`

**Steps:**
1. From subscribers list, click on any subscriber row
2. Navigate to `/subscribers/{id}`

**What to Check:**
Left column — Profile Card:
- [ ] Avatar with initials renders (Avatar component)
- [ ] Full name displays
- [ ] Email displays
- [ ] Status badge shows
- [ ] Phone number (or "—" if null)
- [ ] Member since date (or "—")
- [ ] Plan label (e.g., "Premium" or "Free")

Left column — Stats Card:
- [ ] "Purchases" count = `subscriber.total_purchases`
- [ ] "Total Spent" = `₱{subscriber.total_spent.toLocaleString()}`

Left column — Preferences Card:
- [ ] Categories chips render from `preferences.categories` array
- [ ] Notifications chips render from `preferences.notifications` array (default: ["Email", "Push"])

Right column — Activity Timeline:
- [ ] TimelineComponent renders activity items from API
- [ ] Empty state shows if no activity

Right column — Subscriptions (if any):
- [ ] Each subscription shows: plan_name, started_at → ends_at, StatusBadge

**Action Buttons:**
- [ ] "Send Reminder" button — triggers POST `/customers/{id}/remind`
- [ ] "Suspend" button — triggers POST `/customers/{id}/suspend` with reason "Admin action"
- [ ] Both buttons disable during processing (isProcessing state)
- [ ] After suspend action, page refreshes to show updated status

**Error State:**
- [ ] If API error occurs, red error banner appears at bottom of right column

---

## Flow 9: Store Reviews

### FLOW-18 — Store Reviews List
**Route:** `/store-reviews`
**API Call:** `GET /admin/store-reviews`

**Steps:**
1. Navigate to `http://localhost:3000/store-reviews`

**What to Check:**
- [ ] Page header: "Store Information Review"
- [ ] Filter bar: Search by business name input, Status dropdown (All Statuses, Pending, For Approval, Approved, Rejected), Date Range button
- [ ] Submission count badge (green) shows total
- [ ] Table columns: checkbox, Enroll Date, Business Name, Registration No., Status badge, Actions
- [ ] Status badges use correct colors: For Approval (orange), Approved (green), Rejected (red), Pending (amber)
- [ ] Pagination renders at bottom

**Filter Tests:**
| Filter | Expected |
|--------|----------|
| Status: Pending | Shows pending submissions |
| Status: For Approval | Shows for-approval submissions |
| Status: Approved | Shows approved |
| Search "test business" | Filters by business name |

**Action Menu per row:**
- [ ] "View Details" → navigates to `/store-reviews/{id}`
- [ ] "Approve" → triggers approval action
- [ ] "Reject" → triggers rejection action (danger style)

---

### FLOW-19 — Store Review Detail
**Route:** `/store-reviews/{id}`

**Steps:**
1. Click "View Details" on any review row
2. Navigate to `/store-reviews/{id}`

**What to Check:**
- [ ] Business info card renders
- [ ] Registration number visible
- [ ] Status controls (approve/reject buttons)
- [ ] Sub-tabs for Business, Gallery, Legal documents work

---

## Flow 10: Users Management

### FLOW-20 — Users List Page (Fixed RABBITMQ)
**Route:** `/users`
**API Call:** `GET /admin/users`

**Steps:**
1. Navigate to `http://localhost:3000/users`

**What to Check:**
- [ ] Page header: "User Management" with "Export" and "Invite User" buttons
- [ ] KPI Strip: Total Users, Active, Locked Accounts, 2FA Enabled — all show real values
- [ ] Filter bar: Search input, Role dropdown (All Roles, Super Admin, Admin, Moderator, Support), Status dropdown (All Statuses, Active, Inactive, Locked)
- [ ] "All Users" table with columns: User (gradient avatar + initials + name + email), Role badge, Status (dot + label), Last Login, Created, 2FA badge, Actions
- [ ] Role badges use correct colors (Super Admin = gradient, Admin = blue, Moderator = purple, Support = sky)
- [ ] Status dots: active=green, inactive=gray, locked=red
- [ ] 2FA badge: green "On" or neutral "Off"
- [ ] "Showing X of Y users" count correct

**REGRESSION CHECK:** Before this plan, this page failed to load (RabbitMQ connection error). Verify the page now renders user data correctly.

**Filter Tests:**
| Action | Expected |
|--------|----------|
| Search "jerome" | Table filters by name/email |
| Role: Admin | Shows only admin role users |
| Status: Locked | Shows only locked accounts |
| Combine role + status | Both filters applied |

**Action Menu (per row):**
- For active/inactive users: Edit, Lock (danger)
- For locked users: Unlock, Delete (danger)

**Pagination:**
- [ ] Page numbers, prev/next, per-page info correct

---

## Flow 11: Roles & Permissions

### FLOW-21 — Roles List Page
**Route:** `/roles`
**API Call:** `GET /admin/roles`

**Steps:**
1. Navigate to `http://localhost:3000/roles`

**What to Check:**
- [ ] Page header: "Role Management" with "Create Role" button
- [ ] Tab switcher: "Roles" tab and "Permissions" tab visible
- [ ] "Roles" tab active by default
- [ ] Role cards render in 2-column grid:
  - Role icon with gradient background
  - Role name (bold)
  - Role description
  - "System" badge if `is_system=true`
  - Avatar stack showing assigned users
  - Stats row: Users count, Permissions count, Modules count
  - Permission pills (if any)
  - Footer: Created date, Duplicate button (if allowed), Edit button, Delete button (if allowed)
- [ ] Summary footer bar shows Total Roles, Total Assigned Users, Total Permissions
- [ ] "Manage All Permissions" button at summary bar

**Tab Switch Test:**
- [ ] Click "Permissions" tab → shows "Permissions management coming soon" placeholder
- [ ] Click "Roles" tab → returns to role cards grid

---

### FLOW-22 — Create Role
**Route:** `/roles/create`

**Steps:**
1. Click "Create Role" from roles page

**What to Check:**
- [ ] Form renders at `/roles/create`
- [ ] All input fields functional (forwardRef applied)
- [ ] Permission checkboxes visible
- [ ] Submit button functional

---

### FLOW-23 — Role Detail
**Route:** `/roles/{id}`

**Steps:**
1. Click "Edit" on a role card

**What to Check:**
- [ ] Role detail/edit form renders
- [ ] Existing permissions pre-selected

---

## Flow 12: Business & LOB

### FLOW-24 — Business Organizations
**Route:** `/business`
**API Call:** `GET /business-organizations`

**Steps:**
1. Navigate to `http://localhost:3000/business`

**What to Check:**
- [ ] List of business organizations renders from API
- [ ] Status toggle button per row
- [ ] No static/mock data

---

### FLOW-25 — Line of Business
**Route:** `/lob`
**API Call:** `GET /admin/line-of-business`

**Steps:**
1. Navigate to `http://localhost:3000/lob`

**What to Check:**
- [ ] LOB list renders from API
- [ ] CRUD controls visible

---

### FLOW-26 — Filters
**Route:** `/filters`
**API Call:** `GET /admin/general-filter`

**Steps:**
1. Navigate to `http://localhost:3000/filters`

**What to Check:**
- [ ] General filters list renders from API
- [ ] Filter detail view accessible

---

## Flow 13: Reviews

### FLOW-27 — B-Ticket Reviews
**Route:** `/reviews`

**Steps:**
1. Navigate to `http://localhost:3000/reviews`

**What to Check:**
- [ ] Reviews list renders
- [ ] Common words panel if available
- [ ] No static mock data

---

## Flow 14: Profile

### FLOW-28 — Profile Page (CRITICAL — Profile Record Fix)
**Route:** `/profile`
**API Call:** `GET /user/profile`

**Steps:**
1. Navigate to `http://localhost:3000/profile`
2. Wait for data to load

**What to Check:**
Left column — Profile Information Card:
- [ ] User full name displays (not "—")
- [ ] Role badge renders (e.g., "Super Admin" with green bg)
- [ ] Email address shows
- [ ] "Edit Profile" button visible
- [ ] Avatar circle shows user initials (not "?")
- [ ] "Change Photo" button visible
- [ ] Info grid shows:
  - First Name
  - Last Name
  - Email Address
  - Phone Number
  - Role
  - Department
  - Employee ID (monospace)
  - Member Since date

Left column — Recent Activity Card:
- [ ] Activity items render if `profile.recent_activity` has data
- [ ] Each item: colored dot + action description + time ago
- [ ] "No recent activity" if empty

Right column — Security Card:
- [ ] Password section: date of last change
- [ ] "Change" button on password row
- [ ] 2FA toggle: shows On/Off state
- [ ] Email Notifications toggle: shows On/Off state
- [ ] Active Sessions count
- [ ] Last login timestamp at bottom

Right column — Account Stats Card:
- [ ] Actions Performed: real number
- [ ] Merchants Approved: real number
- [ ] Ads Reviewed: real number
- [ ] Reports Generated: real number

**REGRESSION CHECK:** Before this plan, the profile page showed all "—" placeholders because the admin user had no profile record. Verify real data now populates.

---

## Flow 15: Merchant Portal

### FLOW-29 — Merchant Dashboard (if merchant user available)
**Route:** `/merchant-dashboard`
**API Calls:** `GET /statistics`, `GET /merchant/promotions`, `GET /merchant/ads`

Already covered in FLOW-04.

---

### FLOW-30 — Merchant Ads (Merchant Portal)
**Route:** `/merchant-ads`
**API Call:** `GET /ads` (merchantPortal.ads)

**Steps:**
1. Navigate to `http://localhost:3000/merchant-ads`

**What to Check:**
- [ ] Page header: "My Advertisements"
- [ ] KPI Strip: My Ads total, Active count, Total Impressions, Avg CTR
- [ ] Filter tabs: All, Active, Pending, Rejected, Expired (client-side filter)
- [ ] Placement dropdown
- [ ] Table columns: Ad (icon + name + desc), Placement badge, Budget/Spent (with progress bar), Impressions, Clicks, CTR, Status, Actions (View Stats, Edit, Delete)
- [ ] Filtering by tab updates visible rows (client-side filter on `status` field)
- [ ] "No ads found" empty state shows when filtered to empty

---

### FLOW-31 — Merchant Coupons (Merchant Portal)
**Route:** `/merchant-coupons`
**API Call:** `GET /promotions` (merchantPortal.promotions)

**Steps:**
1. Navigate to `http://localhost:3000/merchant-coupons`

**What to Check:**
- [ ] Page header: "My Coupons"
- [ ] KPI Strip: My Coupons total, Active, Redeemed This Month, Revenue from Coupons
- [ ] Filter tabs: All, Active, Scheduled, Expired, Draft (client-side)
- [ ] Table columns: Coupon code (monospace) + title, Discount value, Type badge, Usage (count + progress bar), Valid Period, Status, Actions (Edit, Copy, Delete)
- [ ] Usage progress bar calculates correctly: `used_count / usage_limit`
- [ ] "No coupons found" empty state

---

## Cross-Cutting Checks (Apply to All Routes)

### DATA TABLE GUARD CHECK
The `DataTable.jsx` component had `Array.isArray` guard added in this plan.

**Test on every list page:**
| Scenario | Expected |
|----------|----------|
| API returns `{ data: [...] }` | Table renders rows |
| API returns `[]` | Table renders empty state (not crash) |
| API returns `null` | Table renders empty state (not crash/TypeError) |
| API returns error | Error boundary or empty state |

### INPUT FORWARDREF CHECK
All `Input.jsx` components (TextInput, Select, etc.) had `React.forwardRef()` applied.

**Test on form pages:** `/merchants/enroll`, `/roles/create`, `/ads/create`, `/coupons/create-promotion`

| Check | Expected |
|-------|----------|
| Click on label → input gets focus | Works correctly |
| Tab through form fields | Focus moves in order |
| react-hook-form register() works | No "cannot read properties of null" errors |
| Form submit validation | Inline errors appear on invalid fields |

### SWR FETCHER NORMALIZATION CHECK
The SWR fetcher now normalizes all response shapes to `{ data, meta }`.

**Verify on data pages that KPI strips populate:**
- `/merchants` — `meta.statistics.{total, active, pending, suspended}`
- `/ads` — `meta.statistics.{total, active, pending, avg_ctr}`
- `/coupons` — `meta.statistics.{total, active, redeemed_today, total_savings}`
- `/subscribers` — `meta.statistics.{total, active, premium, monthly_growth}`
- `/users` — `meta.statistics.{total, active, locked, two_fa_percentage}`

If KPI values show "—" or `0` when data exists in the database, the normalization may not be working for that endpoint's response shape.

---

## Empty State Tests

For each list page, verify the empty state renders correctly (no crashes, helpful message):

| Page | Empty State Message |
|------|---------------------|
| `/merchants` | DataTable: "No results" or similar |
| `/ads` | DataTable empty state |
| `/subscribers` | DataTable empty state |
| `/coupons` | DataTable empty state |
| `/users` | DataTable empty state |
| `/store-reviews` | "No submissions found" |
| `/roles` | "No roles found" |
| `/dashboard` (action queue) | "All caught up!" |
| `/subscribers/{id}` (activity) | Timeline empty state |
| `/merchant-ads` (no ads) | "No ads found" |
| `/merchant-coupons` (no coupons) | "No coupons found" |

---

## Route Availability Verification

All 26 tested routes must load without 404:

| # | Route | Status |
|---|-------|--------|
| 1 | `/` | Redirect to dashboard |
| 2 | `/merchants` | Pass |
| 3 | `/merchants/enroll` | Pass (fixed route) |
| 4 | `/merchants/{id}` | Pass |
| 5 | `/ads` | Pass |
| 6 | `/ads/create` | Pass |
| 7 | `/ads/{id}` | Pass |
| 8 | `/campaigns` | Pass |
| 9 | `/coupons` | Pass |
| 10 | `/coupons/create-promotion` | Pass |
| 11 | `/coupons/{id}` | Pass |
| 12 | `/subscribers` | Pass |
| 13 | `/subscribers/{id}` | Pass |
| 14 | `/store-reviews` | Pass |
| 15 | `/store-reviews/{id}` | Pass |
| 16 | `/business` | Pass |
| 17 | `/lob` | Pass |
| 18 | `/filters` | Pass |
| 19 | `/users` | Pass |
| 20 | `/roles` | Pass |
| 21 | `/roles/create` | Pass |
| 22 | `/roles/{id}` | Pass |
| 23 | `/reviews` | Pass |
| 24 | `/profile` | Pass |
| 25 | `/merchant-dashboard` | Pass |
| 26 | `/merchant-ads` | Pass |
| 27 | `/merchant-coupons` | Pass |

---

## Known E2E Failures (6 of 121 actions)

The 6 failed actions from the automated E2E run are expected to be in non-blocking interaction paths. When manually testing:

1. Monitor browser console for any `TypeError: Cannot read properties of null` (would indicate forwardRef miss)
2. Monitor for `Array is not iterable` errors (would indicate DataTable guard miss)
3. Monitor for any 500 responses in Network tab (would indicate backend regression)
4. Monitor for dashboard KPI cards stuck at `--` (would indicate dashboard API still failing)
5. Monitor for ad detail page showing "Untitled Ad" as title (would indicate column name fix not applied)
6. Monitor for profile page showing all "—" values (would indicate missing profile record)

---

## Sign-Off Checklist

Before marking this plan as QA-passed:

- [ ] Admin dashboard loads successfully for non-merchant admin (no 500)
- [ ] Action queue shows `ads_campaign_name` field (not blank)
- [ ] Dashboard KPI cards show real numbers (not `--`)
- [ ] Ad detail page title shows campaign name (not "Untitled Ad")
- [ ] Users page loads successfully (no RabbitMQ error)
- [ ] Profile page shows real user data (not all "—")
- [ ] Subscribers list page KPI strip populates from `meta.statistics`
- [ ] Subscriber detail page loads and shows profile, stats, activity, subscriptions
- [ ] All 26 routes return 200 (no 404s)
- [ ] Build passes: `npm run build` exits with 0 errors
- [ ] No console errors on any of the 26 routes
- [ ] DataTable does not crash on any page (Array.isArray guard works)
- [ ] Forms accept input correctly on all form pages (forwardRef applied)

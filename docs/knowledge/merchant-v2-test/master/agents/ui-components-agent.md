---
name: UI Components Review
description: Reviews UI consistency, Radix UI usage, custom component library patterns (DataTable, Sheet, GenericModal, FormField, FilterBar), form handling with react-hook-form and Zod, accessibility, and responsive design in the merchant-v2-test codebase.
triggers:
  - src/components/**
  - src/app/**/*.jsx
  - src/app/**/*.js
  - src/hooks/useOnboarding.js
---

# UI Components Review Agent

## Scope

This agent reviews all files under `src/components/` and all page-level JSX/JS files that compose UI from the component library in `src/components/ui/`.

---

## 1. Component Library — 40+ Custom Components

All UI components live in `src/components/ui/`. The key compound patterns are:

### DataTable (`src/components/ui/DataTable.jsx`)

**Correct usage pattern:**
```jsx
<DataTable
  columns={columns}   // Array of { header, key, render?, width? }
  rows={data}         // Always pass data array — DataTable guards against non-arrays internally
  onRowClick={(row) => router.push(`/resource/${row.id}`)}
/>
```

**Rules:**
- Column definitions (`columns` array) must be defined **outside** the component function body as a module-level constant. Flag any `columns` array defined inside a render function — it causes unnecessary re-renders.
- Use `col.render` for anything beyond plain string display (status badges, avatars, action menus).
- `key` for columns should be `index` (numeric) — the component uses index keys (`key={i}`) which is acceptable since columns are static.
- Row `key` uses `ri` (row index) — acceptable for static paginated data. Flag if rows have stable IDs and the `key` is still index-based — prefer `key={row.id || row.uuid}`.
- `onRowClick` is optional. When provided, the row becomes `cursor-pointer`. Destructive actions (delete) must NEVER be triggered by row click — always use `ActionMenu` inside a `render` column.

**Anti-Patterns:**
- Passing non-array to `rows` — always pass `data` from `useList` which returns `[]` as default
- Defining `columns` inside the component (causes new array reference on every render)
- Missing `onRowClick` on list pages that have a detail view
- Embedding full form components inside a `render` column

---

### Sheet (`src/components/ui/Sheet.jsx`)

**Correct usage pattern:**
```jsx
<Sheet
  open={isOpen}
  onClose={() => setIsOpen(false)}
  title="Create Resource"
  description="Optional subtitle"
  width="md"   // 'sm' | 'md' | 'lg' | 'xl'
  footer={
    <>
      <Button variant="outline" onClick={() => setIsOpen(false)}>Cancel</Button>
      <Button variant="action" onClick={handleSubmit}>Save</Button>
    </>
  }
>
  {/* form content */}
</Sheet>
```

**Rules:**
- Sheet is always a **right-side slide-in panel**. Use `Sheet` for create/edit forms.
- Use `GenericModal` for confirmations, alerts, and destructive action confirmations — NOT `Sheet`.
- The `footer` prop renders in a fixed bottom bar. Always include Cancel + primary action in footer for forms.
- Sheet manages body scroll lock (`document.body.style.overflow = 'hidden'`) and Escape key closure. Do not add redundant scroll-lock logic in parent components.
- Width choices: `sm` (380px) for simple single-field sheets, `md` (480px) default for most forms, `lg` (640px) for complex multi-section forms, `xl` (800px) for gallery/preview forms.

**Anti-Patterns:**
- Using `GenericModal` for a create/edit form that requires scrollable content
- Using `Sheet` for a destructive confirmation (delete) — use `GenericModal` instead
- Passing `null` to `open` instead of `false` (strict boolean required)
- Not resetting form state (`reset()`) when Sheet closes

---

### GenericModal (`src/components/ui/GenericModal.jsx`)

**Correct usage:**
```jsx
<GenericModal
  open={showDeleteModal}
  onClose={() => setShowDeleteModal(false)}
  title="Delete Resource?"
  description="This action cannot be undone."
  icon={<TrashIcon />}
  iconColor="error"   // 'brand' | 'success' | 'error' | 'warning' | 'info'
  size="sm"
  footer={
    <>
      <Button variant="outline" onClick={() => setShowDeleteModal(false)}>Cancel</Button>
      <Button variant="action" onClick={handleDelete}>Delete</Button>
    </>
  }
/>
```

**Rules:**
- Always use `iconColor="error"` for destructive confirmations.
- `size="sm"` for single-action confirmations, `size="md"` (default) for confirmations with additional context.
- Modal manages body scroll lock and Escape key — same as Sheet. Do not duplicate.

---

### FormField (`src/components/ui/FormField.jsx`)

**Correct usage:**
```jsx
<FormField label="Filter Name" required helper="Used as the filter key in API queries">
  <Input {...register('name')} placeholder="e.g. Price Range" />
</FormField>
```

**Rules:**
- `FormField` wraps a single input with label, required indicator, and helper text. It does NOT perform validation — validation is always done via react-hook-form + Zod.
- Never pass multiple inputs as children to `FormField` — one field per wrapper.
- `required` prop only adds the visual asterisk (`*`). The actual required validation must be in the Zod schema.
- `helper` text should describe the business purpose, not restate the label.

---

### FilterBar, StatusTabs, FilterSelect (`src/components/ui/FilterBar.jsx`)

**Correct usage:**
```jsx
<FilterBar
  searchPlaceholder="Search by name..."
  onSearch={setSearch}
  actions={<Button variant="ghost">Export</Button>}
>
  <StatusTabs tabs={statusTabs} active={activeTab} onChange={handleTabChange} />
  <div className="w-px h-6 bg-neutral-200" />  {/* divider */}
  <FilterSelect options={categoryOptions} defaultValue="" onChange={setCategory} />
</FilterBar>
```

**Rules:**
- `StatusTabs` and `FilterSelect` are named exports from `FilterBar.jsx` — always import as `{ StatusTabs, FilterSelect }` alongside the default `FilterBar`.
- Changing a `StatusTabs` value MUST reset pagination to page 1. Check that `setPage(1)` is called in the `handleTabChange` function.
- `FilterSelect` uses `defaultValue` (uncontrolled) for initial render. If the filter state needs to be controlled (e.g., cleared programmatically), convert to controlled with `value` prop and `onChange`.

---

### PageHeader (`src/components/ui/PageHeader.jsx`)

**Correct usage:**
```jsx
<PageHeader
  title="Merchant Management"
  subtitle="Manage and monitor all registered merchants"
>
  <Button variant="action">Primary Action</Button>
</PageHeader>
```

**Rules:**
- Every page must use `PageHeader` as the first element inside `AppLayout` content.
- `title` must match the nav item label in the sidebar.
- `subtitle` is required — it should describe the page scope in one short sentence.
- Child actions (buttons) are right-aligned. Limit to 1-2 actions max.

---

## 2. Form Handling — react-hook-form + Zod

### Rules

- All form state must use `react-hook-form`'s `useForm()`. Never use `useState` for individual form fields.
- Validation schemas must be Zod objects. Define the schema outside the component as a module-level constant:
  ```js
  const schema = z.object({
    name: z.string().min(1, 'Name is required'),
    status: z.enum(['active', 'inactive'])
  })

  export default function MyForm() {
    const { register, handleSubmit, formState: { errors } } = useForm({
      resolver: zodResolver(schema)
    })
  }
  ```
- Always use `zodResolver` from `@hookform/resolvers/zod`.
- Display field-level errors using `errors.fieldName?.message` beneath the `FormField`/`Input`.
- For multi-step forms (onboarding), `useOnboarding` hook manages the `useForm` instance per step — do not create a separate `useForm` inside step components.

### File Upload Forms

When a form includes file uploads (as in `useOnboarding.js` legal documents step):
- Use `new FormData()` and set `Content-Type: multipart/form-data`.
- Use `api.post(endpoint, formPayload, { headers: { 'Content-Type': 'multipart/form-data' } })`.
- Never JSON-stringify a FormData object.

### Anti-Patterns to Flag

- `useState` used for form field values (use `register` instead)
- Missing `zodResolver` — schema validation without resolver means validation doesn't run on submit
- `handleSubmit(fn)` called without wrapping the form submit: `<form onSubmit={handleSubmit(onSubmit)}>`
- Not calling `reset()` after successful mutation (form stays dirty)
- Zod schema defined inside the component function (re-created on every render)

---

## 3. Dual Portal Layout — Admin vs Merchant

### Admin Portal

- Uses `AppLayout` + `Sidebar` (`src/components/layout/Sidebar.jsx`)
- Route prefix: `/merchants`, `/ads`, `/campaigns`, `/coupons`, `/subscribers`, `/store-reviews`, `/business`, `/lob`, `/filters`, `/users`, `/roles`, `/dashboard`
- `Sidebar` nav: 5 sections — Overview, Operations, Management, Configuration, Admin

### Merchant Portal

- Uses `AppLayout` + `MerchantSidebar` (`src/components/layout/MerchantSidebar.jsx`)
- Route prefix: `/merchant-dashboard`, `/stores`, `/reviews`, `/merchant-ads`, `/merchant-coupons`, `/team`, `/profile`
- `MerchantSidebar` nav: 4 sections — Overview, Store, Marketing, Account

### Rules

- `Sidebar` and `MerchantSidebar` are nearly identical in structure. Any structural change (logo, search, user info footer) must be applied to **both**.
- `AppLayout` accepts `breadcrumbs` as a string array — first item is the section (e.g., `'Operations'`), second is the page (e.g., `'Merchants'`).
- `AppLayout` has a fixed left margin `ml-[240px]` matching the `w-[240px]` sidebar. Flag any page that doesn't use `AppLayout` (except auth/landing/onboarding pages).

**Anti-Patterns:**
- Adding a nav item to `Sidebar` without checking if it belongs to the admin portal
- Duplicating the user info section logic — `getInitials`, `getDisplayName`, `getRoleName` helpers are defined identically in both sidebars; consider extracting to a shared utility
- Using `AppLayout` with `Sidebar` on a merchant portal route

---

## 4. Accessibility (a11y)

### Required Checks

- [ ] All interactive elements (`<button>`, `<input>`, `<select>`) are keyboard-navigable and focusable.
- [ ] `Sheet` and `GenericModal` close on `Escape` key (already implemented via `useEffect` keydown listener).
- [ ] Modal/Sheet backdrop click closes the overlay (`onClick` on the overlay div checking `e.target === e.currentTarget`).
- [ ] `StatusBadge` and `SubscriptionChip` must have meaningful text content (not icon-only).
- [ ] `Toggle` switches must have `role="switch"` and `aria-checked` attributes — verify in tests like `src/__tests__/filters-page.test.jsx` which asserts `toHaveAttribute('aria-checked', 'true')`.
- [ ] `Avatar` component must have `alt` text or `aria-label` for screen readers.
- [ ] Form inputs must have associated labels via `FormField` wrapper — never a bare `<input>` without `<label>`.
- [ ] `ActionMenu` items must have descriptive `label` text — not just icon-only items.

### Anti-Patterns to Flag

- `<button>` with no text content and no `aria-label` or `title`
- `<img>` without `alt` attribute
- Focus trap not implemented in `Sheet`/`GenericModal` (current implementation doesn't have focus trap — flag if accessibility audit is requested)
- Hardcoded `tabIndex="-1"` on interactive elements

---

## 5. Styling — Tailwind-Only

This codebase uses **Tailwind CSS exclusively**. No CSS modules, no Stylus, no `@apply`.

### Design Tokens in Use

| Token | Value/Class |
|-------|------------|
| `bg-surface-base` | Base card/table background |
| `text-neutral-*` | Text hierarchy (400=muted, 500=secondary, 700=body, 800=strong, 900=heading) |
| `border-neutral-200` | Standard border color |
| `bg-brand-600` | Active tab / primary brand |
| `bg-action` | CTA button color |
| `hover:bg-action-hover` | CTA button hover |
| `text-error` | Error/destructive text |
| `bg-error-light` | Error background tint |

### Rules

- Never add `style={{ }}` inline styles except for dynamic values that cannot be expressed in Tailwind (e.g., `col.width ? { width: col.width } : undefined`).
- Never use arbitrary Tailwind values for colors that have a design token (e.g., use `text-neutral-700` not `text-[#374151]`).
- `font-display` is for headings and sidebar brand name. `font-body` is for all other text.
- Text size scale in use: `text-[10px]`, `text-[11px]`, `text-[12px]`, `text-[12.5px]`, `text-[13px]`, `text-sm (14px)`, `text-[16px]`, `text-[18px]`. Avoid deviating from these sizes.

### Anti-Patterns to Flag

- Inline `style={{ color: '...' }}` for colors available as Tailwind tokens
- `className` strings with arbitrary color values like `text-[#4ade80]` — use `text-success` or the closest token
- `@apply` directives in any file (not used in this codebase)
- Creating a `.module.css` or `.module.styl` file (Tailwind-only project)

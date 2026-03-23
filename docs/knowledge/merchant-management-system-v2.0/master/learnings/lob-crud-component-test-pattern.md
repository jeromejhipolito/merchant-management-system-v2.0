---
format_version: 3
id: lob-crud-component-test-pattern
title: LOB CRUD Component Test Pattern (vitest + @testing-library/react)
domain: testing
priority: high
tags:
  - vitest
  - testing-library
  - useList
  - api-mock
  - crud
  - lob
  - filters
created: 2026-03-01
branch: master
plan: 2026-02-28-lob-filters-crud-wiring
test_results:
  component_tests: 24/24
  full_suite: 51/51
---

## Context

The LOB (Line of Business) and Filters pages follow the same CRUD wiring pattern: a `useList` hook drives the list, and `api.post` / `api.put` / `api.delete` drive mutations. When writing component tests for these pages, the test suite must mock both the hook and the API module at the module level, then assert on API call arguments and `refresh` invocations.

## How It Works

### Module-Level Mocks (Required Setup)

Both `useList` and `api` must be mocked before the component imports them. The standard pattern used across `lob-page.test.jsx` and `filters-page.test.jsx`:

```js
vi.mock('@/components/layout/AppLayout', () => ({
  default: ({ children }) => <div data-testid="app-layout">{children}</div>
}))

vi.mock('@/hooks/useList', () => ({
  default: vi.fn()
}))

vi.mock('@/lib/api', () => ({
  default: {
    get: vi.fn(),
    post: vi.fn(),
    put: vi.fn(),
    delete: vi.fn()
  }
}))

import useList from '@/hooks/useList'
import api from '@/lib/api'
```

`AppLayout` must be mocked because it contains auth guards and sidebar logic that are irrelevant to unit tests and would cause cascading failures.

### The `setupMocks` Factory Pattern

Each test file defines a `setupMocks(data, meta)` factory that configures `useList` return values. For pages that call `useList` for multiple endpoints (e.g., the Filters page calls it for both the filter list and the LOB dropdown), the mock uses `mockImplementation` with endpoint inspection:

```js
// Single-endpoint page (LOB page)
function setupMocks (data = mockCategories, meta = null) {
  useList.mockReturnValue({
    data,
    meta: meta || { total: 5, statistics: { total_subcategories: 8, uncategorized_merchants: 3 } },
    isLoading: false,
    refresh: mockRefresh,
    mutate: mockMutate
  })
}

// Multi-endpoint page (Filters page — LOB list + filter groups)
function setupMocks (data = mockGroups, meta = null) {
  useList.mockImplementation((endpoint) => {
    if (endpoint && endpoint.includes('line-of-business')) {
      return { data: mockLobOptions, meta: null, isLoading: false, refresh: vi.fn(), mutate: vi.fn() }
    }
    return {
      data,
      meta: meta || { statistics: { total: 10, active: 8, custom: 3, used_across: 5 } },
      isLoading: false,
      refresh: mockRefresh,
      mutate: mockMutate
    }
  })
}
```

The key distinction: use `mockReturnValue` when the page calls `useList` once; use `mockImplementation` with endpoint inspection when the page calls `useList` for different resources.

### Toggle Status Test Pattern

The toggle sends a full object PUT (not just `{ status }`). The test verifies the complete payload:

```js
it('calls API put with full object on toggle', async () => {
  const user = userEvent.setup()
  api.put.mockResolvedValueOnce({ data: { success: true } })
  render(<LineOfBusinessPage />)

  const toggles = screen.getAllByRole('switch')
  await user.click(toggles[0])

  await waitFor(() => {
    expect(api.put).toHaveBeenCalledWith(
      expect.stringContaining('1'),
      expect.objectContaining({
        name: 'Food & Beverage',
        description: 'Restaurants, cafes, and food services',
        remarks: 'Core category',
        status: 'inactive'   // toggled from active
      })
    )
  })
  expect(mockRefresh).toHaveBeenCalled()
})
```

This is important: the toggle does NOT send a partial `{ status }` payload — it sends the full item merged with the new status. The test data in `mockCategories` must have all required fields (`name`, `description`, `remarks`, `status`) present so `expect.objectContaining` can verify them.

### Delete Button Selection via SVG Query

The delete button has no accessible label. The reliable selector is querying for the trash icon's SVG polyline:

```js
const deleteButtons = screen.getAllByRole('button').filter(btn => {
  const svg = btn.querySelector('polyline[points="3 6 5 6 21 6"]')
  return svg !== null
})
```

Similarly, the edit (pencil) button is found via:

```js
const editButtons = screen.getAllByRole('button').filter(btn => {
  const svg = btn.querySelector('path[d*="M18.5 2.5"]')
  return svg !== null
})
```

These SVG path selectors are fragile to icon library changes but work reliably with the current Lucide React version.

### Sheet Open/Close Pattern

```js
it('opens create sheet when Add Category clicked', async () => {
  const user = userEvent.setup()
  render(<LineOfBusinessPage />)
  await user.click(screen.getByText('Add Category'))
  expect(screen.getByText('Create a new business category')).toBeInTheDocument()
})

it('closes sheet when Cancel clicked', async () => {
  const user = userEvent.setup()
  render(<LineOfBusinessPage />)
  await user.click(screen.getByText('Add Category'))
  await user.click(screen.getByText('Cancel'))
  expect(screen.queryByText('Create a new business category')).not.toBeInTheDocument()
})
```

The sheet description text is the reliable discriminator between create and edit modes.

### `useList` Params Assertion

```js
it('passes search param to useList', async () => {
  const user = userEvent.setup()
  render(<LineOfBusinessPage />)
  const searchInput = screen.getByPlaceholderText('Search categories...')
  await user.type(searchInput, 'Food')

  expect(useList).toHaveBeenCalledWith(
    '/admin/line-of-business',
    expect.objectContaining({
      params: expect.objectContaining({ search: 'Food' })
    })
  )
})
```

Because `useList` is mocked, every call to it is recorded. The test types into the search input and then verifies the hook was called with the correct params object.

## Implementation Details

### Test File Locations

```
src/__tests__/lob-page.test.jsx      # 22 tests for LineOfBusinessPage
src/__tests__/filters-page.test.jsx  # 24 tests across GeneralFiltersPage + FilterGroup describe blocks
```

### Vitest Configuration

```js
// vitest.config.js
export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'happy-dom',  // NOT jsdom — happy-dom is faster
    globals: true,
    setupFiles: ['./src/__tests__/setup.js'],
    css: false  // Skip CSS parsing for speed
  },
  resolve: {
    alias: { '@': path.resolve(__dirname, './src') }
  }
})
```

### setup.js

```js
import '@testing-library/jest-dom/vitest'
```

Only one line. All matchers (toBeInTheDocument, toHaveValue, etc.) come from here.

### Mock Data Requirements

Mock category objects must mirror the actual backend response shape including both `description` and `desc` fields (the page uses `item?.description ?? item?.desc` for form defaultValue):

```js
{
  id: 1,
  name: 'Food & Beverage',
  description: 'Restaurants, cafes, and food services',
  desc: 'Restaurants, cafes, and food services',   // backend may return either field
  remarks: 'Core category',
  emoji: '🍔',
  emoji_bg: 'bg-orange-100',
  status: 'active',
  merchants_count: 45,
  subcategories: [...]
}
```

### Accordion Expand Pattern (FilterGroup)

The Filters page renders filter rows inside collapsible accordion groups. Tests that need to interact with individual filter rows must first expand the group:

```js
it('opens edit sheet with filter data when edit button clicked', async () => {
  const user = userEvent.setup()
  render(<GeneralFiltersPage />)

  await user.click(screen.getByText('Location Filters'))  // expand group first

  const editButtons = screen.getAllByRole('button').filter(btn => {
    const svg = btn.querySelector('path[d*="M18.5 2.5"]')
    return svg !== null
  })
  await user.click(editButtons[0])

  expect(screen.getByText('Edit Filter')).toBeInTheDocument()
  expect(screen.getByDisplayValue('City Filter')).toBeInTheDocument()
})
```

### Cross-References

- Source: `src/app/lob/page.jsx`, `src/app/filters/page.jsx`
- Hook: `src/hooks/useList.js`
- API client: `src/lib/api.js`
- Test files: `src/__tests__/lob-page.test.jsx`, `src/__tests__/filters-page.test.jsx`

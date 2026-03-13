import { render, screen, within, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { vi, describe, it, expect, beforeEach } from 'vitest'
import LineOfBusinessPage from '@/app/lob/page'

const mockRefresh = vi.fn()
const mockFilterRefresh = vi.fn()
const mockMutate = vi.fn()
const mockShowToast = vi.fn()
const mockDismissToast = vi.fn()
const mockHasPermission = vi.fn().mockReturnValue(true)
let mockPermissions = ['lineOfBusiness.update', 'lineOfBusiness.create', 'lineOfBusiness.delete', 'generalFilter.update', 'generalFilter.create', 'generalFilter.delete']

vi.mock('@/components/layout/AppLayout', () => ({
  default: ({ children }) => <div data-testid="app-layout">{children}</div>
}))

vi.mock('@/hooks/useList', () => ({
  default: vi.fn()
}))

vi.mock('@/hooks/useDebouncedValue', () => ({
  default: (value) => value
}))

vi.mock('@/hooks/useToast', () => ({
  default: () => ({
    toast: null,
    showToast: mockShowToast,
    dismissToast: mockDismissToast
  })
}))

vi.mock('@/stores/authStore', () => ({
  default: (selector) => selector({
    hasPermission: mockHasPermission,
    permissions: mockPermissions
  })
}))

vi.mock('@/components/ui/Toast', () => ({
  default: () => null
}))

vi.mock('@/components/ui/EmptyState', () => ({
  default: ({ title, description }) => (
    <div data-testid="empty-state">
      <p>{title}</p>
      {description && <p>{description}</p>}
    </div>
  )
}))

vi.mock('@/components/ui/Pagination', () => ({
  default: ({ page, totalPages, onPageChange }) => (
    <div data-testid="pagination">
      <span>Page {page} of {totalPages}</span>
      <button onClick={() => onPageChange(page + 1)}>Next</button>
    </div>
  )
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

const mockCategories = [
  {
    id: 1,
    name: 'Food & Beverage',
    description: 'Restaurants, cafes, and food services',
    remarks: 'Core category',
    status: 'Active',
    icon_url: 'http://example.com/icons/food.png',
    merchants_count: 12,
    created_at: '2026-01-15T10:00:00Z',
    updated_at: '2026-02-20T14:30:00Z'
  },
  {
    id: 2,
    name: 'Entertainment',
    description: 'Events and entertainment venues',
    remarks: '',
    status: 'Inactive',
    icon_url: '',
    merchants_count: 0,
    created_at: '2026-01-20T10:00:00Z',
    updated_at: '2026-02-22T14:30:00Z'
  }
]

const mockFilters = [
  { id: 101, name: 'City Filter', description: 'Filter by city', remarks: '', status: 'Active', line_of_business_id: 1, merchants_count: 89, created_at: '2026-01-20T10:00:00Z', updated_at: '2026-02-20T10:00:00Z' },
  { id: 102, name: 'Price Range', description: 'Filter by price', remarks: 'For pricing', status: 'Inactive', line_of_business_id: 1, merchants_count: 0, created_at: '2026-01-21T10:00:00Z', updated_at: '2026-02-21T10:00:00Z' }
]

function setupMocks (data = mockCategories, meta = null, isLoading = false, filters = mockFilters) {
  useList.mockImplementation((endpoint, options) => {
    if (endpoint && endpoint.includes('general-filter')) {
      if (options?.enabled === false) {
        return { data: [], meta: null, isLoading: false, refresh: mockFilterRefresh, mutate: vi.fn() }
      }
      return { data: filters, meta: null, isLoading: false, refresh: mockFilterRefresh, mutate: vi.fn() }
    }
    return {
      data,
      meta: meta || {
        total: 5,
        per_page: 15,
        current_page: 1,
        last_page: 1
      },
      isLoading,
      refresh: mockRefresh,
      mutate: mockMutate
    }
  })
}

describe('LineOfBusinessPage', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mockHasPermission.mockReturnValue(true)
    mockPermissions = ['lineOfBusiness.update', 'lineOfBusiness.create', 'lineOfBusiness.delete', 'generalFilter.update', 'generalFilter.create', 'generalFilter.delete']
    setupMocks()
  })

  it('renders page title and subtitle', () => {
    render(<LineOfBusinessPage />)
    expect(screen.getByText('Line of Business')).toBeInTheDocument()
    expect(screen.getByText('Configure business categories and classifications')).toBeInTheDocument()
  })

  it('renders KPI strip with category counts', () => {
    render(<LineOfBusinessPage />)
    expect(screen.getByText('Total Categories')).toBeInTheDocument()
    const activeEls = screen.getAllByText('Active')
    expect(activeEls.length).toBeGreaterThanOrEqual(1)
    const inactiveEls = screen.getAllByText('Inactive')
    expect(inactiveEls.length).toBeGreaterThanOrEqual(1)
    expect(screen.getByText('5')).toBeInTheDocument()
    expect(screen.getByText('Currently enabled')).toBeInTheDocument()
    expect(screen.getByText('Currently disabled')).toBeInTheDocument()
  })

  it('renders search input with placeholder', () => {
    render(<LineOfBusinessPage />)
    expect(screen.getByPlaceholderText('Search categories...')).toBeInTheDocument()
  })

  it('renders Add Category button', () => {
    render(<LineOfBusinessPage />)
    expect(screen.getByText('Add Category')).toBeInTheDocument()
  })

  it('renders category list from API data', () => {
    render(<LineOfBusinessPage />)
    const foodEls = screen.getAllByText('Food & Beverage')
    expect(foodEls.length).toBeGreaterThanOrEqual(1)
    expect(screen.getByText('Entertainment')).toBeInTheDocument()
    expect(screen.getByText('Business Categories')).toBeInTheDocument()
  })

  it('shows empty state when no data', () => {
    setupMocks([], { total: 0, per_page: 15, current_page: 1, last_page: 1 })
    render(<LineOfBusinessPage />)
    expect(screen.getByTestId('empty-state')).toBeInTheDocument()
    expect(screen.getByText('No categories found')).toBeInTheDocument()
  })

  it('shows loading skeleton when data is loading', () => {
    setupMocks([], null, true)
    const { container } = render(<LineOfBusinessPage />)
    const skeletons = container.querySelectorAll('.animate-pulse')
    expect(skeletons.length).toBe(6)
    expect(screen.queryByText('Business Categories')).not.toBeInTheDocument()
  })

  it('updates search input value on type', async () => {
    const user = userEvent.setup()
    render(<LineOfBusinessPage />)
    const searchInput = screen.getByPlaceholderText('Search categories...')
    await user.type(searchInput, 'Food')
    expect(searchInput).toHaveValue('Food')
  })

  it('renders toggle switches for each category', () => {
    render(<LineOfBusinessPage />)
    const toggles = screen.getAllByRole('switch')
    expect(toggles.length).toBeGreaterThanOrEqual(2)
    expect(toggles[0]).toHaveAttribute('aria-checked', 'true')
    expect(toggles[1]).not.toHaveAttribute('aria-checked', 'true')
  })

  it('opens create sheet when Add Category clicked', async () => {
    const user = userEvent.setup()
    render(<LineOfBusinessPage />)
    await user.click(screen.getByText('Add Category'))
    expect(screen.getByText('Create a new business category')).toBeInTheDocument()
  })

  it('renders sheet form fields when open', async () => {
    const user = userEvent.setup()
    render(<LineOfBusinessPage />)
    await user.click(screen.getByText('Add Category'))
    expect(screen.getByText('Category Name')).toBeInTheDocument()
    const descEls = screen.getAllByText('Description')
    expect(descEls.length).toBeGreaterThanOrEqual(1)
    const remarksEls = screen.getAllByText('Remarks')
    expect(remarksEls.length).toBeGreaterThanOrEqual(1)
    const statusEls = screen.getAllByText('Status')
    expect(statusEls.length).toBeGreaterThanOrEqual(1)
    expect(screen.getByPlaceholderText('e.g. Food & Beverage')).toBeInTheDocument()
    expect(screen.getByText('Cancel')).toBeInTheDocument()
  })

  it('renders icon upload area in create form', async () => {
    const user = userEvent.setup()
    render(<LineOfBusinessPage />)
    await user.click(screen.getByText('Add Category'))
    expect(screen.getByLabelText('Upload icon')).toBeInTheDocument()
    expect(screen.getByTestId('icon-file-input')).toBeInTheDocument()
    expect(screen.getByText(/Drop image here or/)).toBeInTheDocument()
  })

  it('shows icon preview when editing item with icon_url', async () => {
    const user = userEvent.setup()
    render(<LineOfBusinessPage />)
    const editButtons = screen.getAllByLabelText('Edit category')
    await user.click(editButtons[0])
    expect(screen.getByAltText('Icon preview')).toBeInTheDocument()
    expect(screen.getByText('Change icon')).toBeInTheDocument()
    expect(screen.getByText('Remove')).toBeInTheDocument()
  })

  it('renders icon_url as image in category list', () => {
    render(<LineOfBusinessPage />)
    const icons = screen.getAllByAltText('Food & Beverage')
    expect(icons.length).toBeGreaterThanOrEqual(1)
    expect(icons[0].tagName).toBe('IMG')
    expect(icons[0]).toHaveAttribute('src', 'http://example.com/icons/food.png')
  })

  it('renders letter fallback when no icon_url', () => {
    render(<LineOfBusinessPage />)
    const entertainmentRow = screen.getByText('Entertainment').closest('[role="row"]')
    const letterFallback = within(entertainmentRow).getByText('E')
    expect(letterFallback).toBeInTheDocument()
  })

  it('renders status select with active/inactive options', async () => {
    const user = userEvent.setup()
    render(<LineOfBusinessPage />)
    await user.click(screen.getByText('Add Category'))

    const allSelects = screen.getAllByRole('combobox')
    const statusSelect = allSelects.find(s => {
      const options = within(s).queryAllByRole('option')
      return options.some(o => o.textContent === 'Active') && options.some(o => o.textContent === 'Inactive')
    })
    expect(statusSelect).toBeTruthy()
  })

  it('closes sheet when Cancel clicked', async () => {
    const user = userEvent.setup()
    render(<LineOfBusinessPage />)
    await user.click(screen.getByText('Add Category'))
    expect(screen.getByText('Create a new business category')).toBeInTheDocument()
    await user.click(screen.getByText('Cancel'))
    expect(screen.queryByText('Create a new business category')).not.toBeInTheDocument()
  })

  it('submits create form via API post with FormData', async () => {
    const user = userEvent.setup()
    api.post.mockResolvedValueOnce({ data: { success: true } })
    render(<LineOfBusinessPage />)

    await user.click(screen.getByText('Add Category'))
    await user.type(screen.getByPlaceholderText('e.g. Food & Beverage'), 'New Category')

    await user.click(screen.getByText('Create'))

    await waitFor(() => {
      expect(api.post).toHaveBeenCalledWith(
        '/admin/line-of-business',
        expect.any(FormData),
        expect.objectContaining({
          headers: { 'Content-Type': 'multipart/form-data' }
        })
      )
    })
  })

  it('shows inline field errors on 422 validation failure', async () => {
    const user = userEvent.setup()
    api.post.mockRejectedValueOnce({
      response: {
        status: 422,
        data: {
          message: 'The given data was invalid.',
          errors: {
            name: ['The name has already been taken.']
          }
        }
      }
    })
    render(<LineOfBusinessPage />)

    await user.click(screen.getByText('Add Category'))
    await user.type(screen.getByPlaceholderText('e.g. Food & Beverage'), 'Duplicate Name')
    await user.click(screen.getByText('Create'))

    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent('The name has already been taken.')
    })
  })

  it('clears field error on input change', async () => {
    const user = userEvent.setup()
    api.post.mockRejectedValueOnce({
      response: {
        status: 422,
        data: {
          message: 'The given data was invalid.',
          errors: {
            name: ['The name has already been taken.']
          }
        }
      }
    })
    render(<LineOfBusinessPage />)

    await user.click(screen.getByText('Add Category'))
    const nameInput = screen.getByPlaceholderText('e.g. Food & Beverage')
    await user.type(nameInput, 'Duplicate Name')
    await user.click(screen.getByText('Create'))

    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent('The name has already been taken.')
    })

    await user.type(nameInput, ' Fixed')
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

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
          status: 'inactive'
        })
      )
    })
    expect(mockRefresh).toHaveBeenCalled()
  })

  it('opens delete modal when delete button clicked', async () => {
    const user = userEvent.setup()
    render(<LineOfBusinessPage />)

    const deleteButtons = screen.getAllByLabelText('Delete category')
    await user.click(deleteButtons[0])
    expect(screen.getByText('Delete Food & Beverage?')).toBeInTheDocument()
  })

  it('calls API delete and refreshes on confirm', async () => {
    const user = userEvent.setup()
    api.delete.mockResolvedValueOnce({ data: { success: true } })
    render(<LineOfBusinessPage />)

    const deleteButtons = screen.getAllByLabelText('Delete category')
    await user.click(deleteButtons[0])

    const deleteConfirmBtn = screen.getByRole('button', { name: /^Delete$/ })
    await user.click(deleteConfirmBtn)

    await waitFor(() => {
      expect(api.delete).toHaveBeenCalledWith(expect.stringContaining('1'))
    })
  })

  it('opens edit sheet with pre-filled data when edit button clicked', async () => {
    const user = userEvent.setup()
    render(<LineOfBusinessPage />)

    const editButtons = screen.getAllByLabelText('Edit category')
    expect(editButtons.length).toBeGreaterThanOrEqual(1)
    await user.click(editButtons[0])

    const editCatHeaders = screen.getAllByText('Edit Category')
    expect(editCatHeaders.length).toBeGreaterThanOrEqual(1)
    expect(screen.getByDisplayValue('Food & Beverage')).toBeInTheDocument()
  })

  it('shows detail panel with category info', () => {
    render(<LineOfBusinessPage />)
    expect(screen.getByText('Details')).toBeInTheDocument()
    const statusLabels = screen.getAllByText('Status')
    expect(statusLabels.length).toBeGreaterThanOrEqual(1)
    expect(screen.getByText('Merchants')).toBeInTheDocument()
    expect(screen.getByText('Remarks')).toBeInTheDocument()
    expect(screen.getByText('Created')).toBeInTheDocument()
    expect(screen.getByText('Updated')).toBeInTheDocument()
  })

  it('shows merchant count in detail panel', () => {
    render(<LineOfBusinessPage />)
    expect(screen.getByText('Merchants')).toBeInTheDocument()
    const twelves = screen.getAllByText('12')
    expect(twelves.length).toBeGreaterThanOrEqual(1)
  })

  it('shows merchant count in category rows', () => {
    render(<LineOfBusinessPage />)
    const merchantLabels = screen.getAllByText('merchants')
    expect(merchantLabels.length).toBeGreaterThanOrEqual(2)
  })

  it('shows filter merchant count in inline rows', () => {
    render(<LineOfBusinessPage />)
    expect(screen.getByText('89 merchants')).toBeInTheDocument()
    expect(screen.getByText('0 merchants')).toBeInTheDocument()
  })

  it('shows Edit Category button in detail panel', () => {
    render(<LineOfBusinessPage />)
    const editCatButtons = screen.getAllByText('Edit Category')
    expect(editCatButtons.length).toBeGreaterThanOrEqual(1)
  })

  it('passes debounced search param to useList', async () => {
    const user = userEvent.setup()
    render(<LineOfBusinessPage />)

    const searchInput = screen.getByPlaceholderText('Search categories...')
    await user.type(searchInput, 'Food')

    expect(useList).toHaveBeenCalledWith(
      '/admin/line-of-business',
      expect.objectContaining({
        params: expect.objectContaining({
          'filter[q]': 'Food'
        })
      })
    )
  })

  it('submits edit form via API post with method spoofing', async () => {
    const user = userEvent.setup()
    api.post.mockResolvedValueOnce({ data: { success: true } })
    render(<LineOfBusinessPage />)

    const editButtons = screen.getAllByLabelText('Edit category')
    await user.click(editButtons[0])

    const nameInput = screen.getByDisplayValue('Food & Beverage')
    await user.clear(nameInput)
    await user.type(nameInput, 'Updated Name')

    await user.click(screen.getByText('Save Changes'))

    await waitFor(() => {
      expect(api.post).toHaveBeenCalledWith(
        expect.stringContaining('1'),
        expect.any(FormData),
        expect.objectContaining({
          headers: { 'Content-Type': 'multipart/form-data' },
          params: { _method: 'PUT' }
        })
      )
    })
  })

  it('renders status filter dropdown', () => {
    render(<LineOfBusinessPage />)
    const allSelects = screen.getAllByRole('combobox')
    const statusFilter = allSelects.find(s => {
      const options = within(s).queryAllByRole('option')
      return options.some(o => o.textContent === 'All Status')
    })
    expect(statusFilter).toBeTruthy()
  })

  it('shows pagination when multiple pages exist', () => {
    setupMocks(mockCategories, { total: 30, per_page: 15, current_page: 1, last_page: 2 })
    render(<LineOfBusinessPage />)
    expect(screen.getByTestId('pagination')).toBeInTheDocument()
  })

  it('does not show pagination for single page', () => {
    render(<LineOfBusinessPage />)
    expect(screen.queryByTestId('pagination')).not.toBeInTheDocument()
  })

  it('hides write actions when no write permission', () => {
    mockPermissions = []
    render(<LineOfBusinessPage />)
    expect(screen.queryByText('Add Category')).not.toBeInTheDocument()
    const toggles = screen.queryAllByRole('switch')
    expect(toggles).toHaveLength(0)
  })

  it('hides delete buttons when no delete permission', () => {
    mockPermissions = ['lineOfBusiness.update', 'lineOfBusiness.create']
    render(<LineOfBusinessPage />)
    expect(screen.getByText('Add Category')).toBeInTheDocument()
    const deleteButtons = screen.queryAllByLabelText('Delete category')
    expect(deleteButtons).toHaveLength(0)
  })

  it('shows success toast on toggle', async () => {
    const user = userEvent.setup()
    api.put.mockResolvedValueOnce({ data: { success: true } })
    render(<LineOfBusinessPage />)

    const toggles = screen.getAllByRole('switch')
    await user.click(toggles[0])

    await waitFor(() => {
      expect(mockShowToast).toHaveBeenCalledWith(
        expect.objectContaining({ variant: 'success' })
      )
    })
  })

  it('shows error toast on failed toggle', async () => {
    const user = userEvent.setup()
    api.put.mockRejectedValueOnce(new Error('Network error'))
    render(<LineOfBusinessPage />)

    const toggles = screen.getAllByRole('switch')
    await user.click(toggles[0])

    await waitFor(() => {
      expect(mockShowToast).toHaveBeenCalledWith(
        expect.objectContaining({ variant: 'error' })
      )
    })
  })

  it('has keyboard-accessible category rows', () => {
    render(<LineOfBusinessPage />)
    const rows = screen.getAllByRole('row')
    expect(rows.length).toBe(2)
    rows.forEach(row => {
      const button = within(row).getAllByRole('button').find(b => b.getAttribute('tabindex') === '0')
      expect(button).toBeTruthy()
    })
  })

  describe('Filter Management', () => {
    it('shows filters section in detail panel with filter count', () => {
      render(<LineOfBusinessPage />)
      expect(screen.getByText('Filters (2)')).toBeInTheDocument()
    })

    it('renders filter names in the detail panel', () => {
      render(<LineOfBusinessPage />)
      expect(screen.getAllByText('City Filter').length).toBeGreaterThanOrEqual(1)
      expect(screen.getAllByText('Price Range').length).toBeGreaterThanOrEqual(1)
    })

    it('shows Add Filter button when user has filter write permission', () => {
      render(<LineOfBusinessPage />)
      expect(screen.getByText('+ Add Filter')).toBeInTheDocument()
    })

    it('hides Add Filter button when no filter write permission', () => {
      mockPermissions = ['lineOfBusiness.update', 'lineOfBusiness.create', 'lineOfBusiness.delete']
      render(<LineOfBusinessPage />)
      expect(screen.queryByText('+ Add Filter')).not.toBeInTheDocument()
    })

    it('shows empty state when no filters exist', () => {
      setupMocks(mockCategories, null, false, [])
      render(<LineOfBusinessPage />)
      expect(screen.getByText('No filters yet. Add filters to organize this category.')).toBeInTheDocument()
    })

    it('opens filter create sheet when Add Filter clicked', async () => {
      const user = userEvent.setup()
      render(<LineOfBusinessPage />)
      await user.click(screen.getByText('+ Add Filter'))
      expect(screen.getByText('Create a new filter for this category')).toBeInTheDocument()
      expect(screen.getByText('Filter Name')).toBeInTheDocument()
      expect(screen.getByPlaceholderText('e.g. Price Range')).toBeInTheDocument()
    })

    it('filter form does not show Line of Business dropdown', async () => {
      const user = userEvent.setup()
      render(<LineOfBusinessPage />)
      await user.click(screen.getByText('+ Add Filter'))
      const form = document.getElementById('filter-form')
      expect(form).toBeInTheDocument()
      expect(form.querySelector('select[name="line_of_business_id"]')).toBeNull()
    })

    it('submits filter create with auto-set line_of_business_id', async () => {
      const user = userEvent.setup()
      api.post.mockResolvedValueOnce({ data: { success: true } })
      render(<LineOfBusinessPage />)

      await user.click(screen.getByText('+ Add Filter'))
      await user.type(screen.getByPlaceholderText('e.g. Price Range'), 'New Filter')
      await user.click(screen.getByText('Create'))

      await waitFor(() => {
        expect(api.post).toHaveBeenCalledWith(
          '/admin/general-filter',
          expect.objectContaining({
            name: 'New Filter',
            line_of_business_id: 1
          })
        )
      })
    })

    it('opens filter edit sheet with pre-filled data', async () => {
      const user = userEvent.setup()
      render(<LineOfBusinessPage />)

      const editFilterButtons = screen.getAllByLabelText('Edit filter')
      await user.click(editFilterButtons[0])

      expect(screen.getByText('Edit Filter')).toBeInTheDocument()
      expect(screen.getByDisplayValue('City Filter')).toBeInTheDocument()
    })

    it('opens filter delete modal when delete filter clicked', async () => {
      const user = userEvent.setup()
      render(<LineOfBusinessPage />)

      const deleteFilterButtons = screen.getAllByLabelText('Delete filter')
      await user.click(deleteFilterButtons[0])

      expect(screen.getByText('Delete City Filter?')).toBeInTheDocument()
    })

    it('calls API delete for filter and refreshes', async () => {
      const user = userEvent.setup()
      api.delete.mockResolvedValueOnce({ data: { success: true } })
      render(<LineOfBusinessPage />)

      const deleteFilterButtons = screen.getAllByLabelText('Delete filter')
      await user.click(deleteFilterButtons[0])

      const deleteConfirmBtn = screen.getByRole('button', { name: /^Delete$/ })
      await user.click(deleteConfirmBtn)

      await waitFor(() => {
        expect(api.delete).toHaveBeenCalledWith(expect.stringContaining('101'))
      })
      expect(mockFilterRefresh).toHaveBeenCalled()
    })

    it('hides filter edit/delete buttons when no permissions', () => {
      mockPermissions = ['lineOfBusiness.update', 'lineOfBusiness.create', 'lineOfBusiness.delete']
      render(<LineOfBusinessPage />)
      expect(screen.queryAllByLabelText('Edit filter')).toHaveLength(0)
      expect(screen.queryAllByLabelText('Delete filter')).toHaveLength(0)
    })

    it('shows inline field errors on filter 422 validation failure', async () => {
      const user = userEvent.setup()
      api.post.mockRejectedValueOnce({
        response: {
          status: 422,
          data: {
            message: 'The given data was invalid.',
            errors: {
              name: ['The name has already been taken.']
            }
          }
        }
      })
      render(<LineOfBusinessPage />)

      await user.click(screen.getByText('+ Add Filter'))
      await user.type(screen.getByPlaceholderText('e.g. Price Range'), 'Duplicate')
      await user.click(screen.getByText('Create'))

      await waitFor(() => {
        expect(screen.getByRole('alert')).toHaveTextContent('The name has already been taken.')
      })
    })

    it('fetches filters scoped to selected LOB', () => {
      render(<LineOfBusinessPage />)
      expect(useList).toHaveBeenCalledWith(
        '/admin/general-filter',
        expect.objectContaining({
          params: expect.objectContaining({
            'filter[line_of_business_id]': 1
          })
        })
      )
    })
  })
})

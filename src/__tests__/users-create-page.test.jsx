import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { vi, describe, it, expect, beforeEach } from 'vitest'

const mockPush = vi.fn()
const mockMutate = vi.fn().mockResolvedValue({})
const mockShowToast = vi.fn()
const mockDismissToast = vi.fn()

let mockSearchParams = new URLSearchParams()
let mockEditUserData = null

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: mockPush }),
  useSearchParams: () => mockSearchParams
}))

vi.mock('@/hooks/usePermissionGuard', () => ({
  default: vi.fn(() => true)
}))

vi.mock('@/components/layout/AppLayout', () => ({
  default: ({ children }) => <div data-testid="app-layout">{children}</div>
}))

vi.mock('@/components/ui/FormCard', () => ({
  default: ({ title, children }) => <div data-testid={`form-card-${title}`}>{title && <h3>{title}</h3>}{children}</div>
}))

vi.mock('@/components/ui/FormField', () => ({
  default: ({ label, required, children }) => (
    <div data-testid={`form-field-${label}`}>
      <label>{label}{required && ' *'}</label>
      {children}
    </div>
  )
}))

vi.mock('@/components/ui/FormRow', () => ({
  default: ({ children }) => <div data-testid="form-row">{children}</div>
}))

vi.mock('@/components/ui/Input', () => ({
  TextInput: ({ name, type, placeholder, value, onChange, disabled, className, autoFocus }) => (
    <input
      data-testid={`input-${name}`}
      name={name}
      type={type || 'text'}
      placeholder={placeholder}
      value={value}
      onChange={onChange}
      disabled={disabled}
      className={className}
      autoFocus={autoFocus}
    />
  )
}))

vi.mock('@/components/ui/Button', () => ({
  default: ({ children, onClick, loading, disabled, variant }) => (
    <button onClick={onClick} disabled={disabled || loading} data-variant={variant}>
      {children}
    </button>
  )
}))

vi.mock('@/components/ui/Checkbox', () => ({
  default: ({ checked }) => (
    <input type="checkbox" checked={checked} readOnly data-testid="checkbox" />
  )
}))

vi.mock('@/components/ui/Toast', () => ({
  default: () => null
}))

vi.mock('@/hooks/useMutation', () => ({
  default: () => ({
    mutate: mockMutate,
    isLoading: false
  })
}))

vi.mock('@/hooks/useList', () => ({
  default: () => ({
    data: [
      { id: 1, name: 'super admin', description: 'Super Admin access', permissions: Array(66).fill({}) },
      { id: 2, name: 'viewer', description: 'Viewer access', permissions: Array(2).fill({}) }
    ]
  })
}))

vi.mock('@/hooks/useDetail', () => ({
  default: () => ({ data: mockEditUserData })
}))

vi.mock('@/hooks/useToast', () => ({
  default: () => ({
    toast: null,
    showToast: mockShowToast,
    dismissToast: mockDismissToast
  })
}))

import CreateUserPageWrapper from '@/app/users/create/page'

const writeTextMock = vi.fn().mockResolvedValue(undefined)

beforeEach(() => {
  vi.clearAllMocks()
  mockSearchParams = new URLSearchParams()
  mockEditUserData = null
  writeTextMock.mockClear()
  Object.defineProperty(navigator, 'clipboard', {
    value: { writeText: writeTextMock },
    writable: true,
    configurable: true
  })
})

describe('Create User Page', () => {
  describe('Page Rendering', () => {
    it('renders page title and subtitle for create mode', () => {
      render(<CreateUserPageWrapper />)

      expect(screen.getByText('Invite New User')).toBeInTheDocument()
      expect(screen.getByText('Create a new platform user with a generated password.')).toBeInTheDocument()
    })

    it('renders page title and subtitle for edit mode', () => {
      mockSearchParams = new URLSearchParams('edit=1')
      mockEditUserData = {
        id: 1, name: 'Test', email: 'test@test.com',
        roles: [{ id: 1, name: 'super admin' }], updated_at: '2026-03-19T00:00:00Z'
      }
      render(<CreateUserPageWrapper />)

      expect(screen.getByText('Edit User')).toBeInTheDocument()
      expect(screen.getByText('Update user information and role assignments')).toBeInTheDocument()
    })

    it('renders Back to Users button', () => {
      render(<CreateUserPageWrapper />)

      expect(screen.getByText('Back to Users')).toBeInTheDocument()
    })

    it('renders User Information card', () => {
      render(<CreateUserPageWrapper />)

      expect(screen.getByTestId('form-card-User Information')).toBeInTheDocument()
    })

    it('renders Role Assignment card', () => {
      render(<CreateUserPageWrapper />)

      expect(screen.getByTestId('form-card-Role Assignment')).toBeInTheDocument()
    })

    it('renders Cancel and Invite User buttons in create mode', () => {
      render(<CreateUserPageWrapper />)

      expect(screen.getByRole('button', { name: /cancel/i })).toBeInTheDocument()
      expect(screen.getByRole('button', { name: /invite user/i })).toBeInTheDocument()
    })

    it('renders Cancel and Update User buttons in edit mode', () => {
      mockSearchParams = new URLSearchParams('edit=1')
      mockEditUserData = {
        id: 1, name: 'Test', email: 'test@test.com',
        roles: [{ id: 1, name: 'super admin' }], updated_at: '2026-03-19T00:00:00Z'
      }
      render(<CreateUserPageWrapper />)

      expect(screen.getByRole('button', { name: /cancel/i })).toBeInTheDocument()
      expect(screen.getByRole('button', { name: /update user/i })).toBeInTheDocument()
    })

    it('returns null when user has no access', async () => {
      const { default: usePermissionGuard } = await import('@/hooks/usePermissionGuard')
      vi.mocked(usePermissionGuard).mockReturnValueOnce(false)

      const { container } = render(<CreateUserPageWrapper />)

      await waitFor(() => {
        expect(container.querySelector('[data-testid="app-layout"]')).not.toBeInTheDocument()
      })
    })
  })

  describe('User Information Fields', () => {
    it('renders name field with placeholder', () => {
      render(<CreateUserPageWrapper />)

      const input = screen.getByTestId('input-name')
      expect(input).toBeInTheDocument()
      expect(input.placeholder).toBe('e.g., John Doe')
    })

    it('renders email field with placeholder', () => {
      render(<CreateUserPageWrapper />)

      const input = screen.getByTestId('input-email')
      expect(input).toBeInTheDocument()
      expect(input.placeholder).toBe('e.g., user@company.com')
    })

    it('renders phone number field with placeholder', () => {
      render(<CreateUserPageWrapper />)

      const input = screen.getByTestId('input-phone_number')
      expect(input).toBeInTheDocument()
      expect(input.placeholder).toBe('e.g., +63 912 345 6789')
    })

    it('name field accepts input', async () => {
      const user = userEvent.setup()
      render(<CreateUserPageWrapper />)

      const input = screen.getByTestId('input-name')
      await user.type(input, 'John Doe')
      expect(input.value).toBe('John Doe')
    })

    it('email field accepts input', async () => {
      const user = userEvent.setup()
      render(<CreateUserPageWrapper />)

      const input = screen.getByTestId('input-email')
      await user.type(input, 'john@test.com')
      expect(input.value).toBe('john@test.com')
    })

    it('phone field accepts input', async () => {
      const user = userEvent.setup()
      render(<CreateUserPageWrapper />)

      const input = screen.getByTestId('input-phone_number')
      await user.type(input, '+639123456789')
      expect(input.value).toBe('+639123456789')
    })

    it('email is disabled in edit mode', () => {
      mockSearchParams = new URLSearchParams('edit=1')
      mockEditUserData = {
        id: 1, name: 'Test', email: 'test@test.com',
        roles: [{ id: 1, name: 'super admin' }], updated_at: '2026-03-19T00:00:00Z'
      }
      render(<CreateUserPageWrapper />)

      const input = screen.getByTestId('input-email')
      expect(input).toBeDisabled()
    })

    it('shows email cannot be changed message in edit mode', () => {
      mockSearchParams = new URLSearchParams('edit=1')
      mockEditUserData = {
        id: 1, name: 'Test', email: 'test@test.com',
        roles: [{ id: 1, name: 'super admin' }], updated_at: '2026-03-19T00:00:00Z'
      }
      render(<CreateUserPageWrapper />)

      expect(screen.getByText('Email cannot be changed after creation')).toBeInTheDocument()
    })

    it('populates fields from edit data', () => {
      mockSearchParams = new URLSearchParams('edit=1')
      mockEditUserData = {
        id: 1, name: 'Existing User', email: 'existing@test.com',
        phone_number: '+639999999999',
        roles: [{ id: 2, name: 'viewer' }], updated_at: '2026-03-19T00:00:00Z'
      }
      render(<CreateUserPageWrapper />)

      expect(screen.getByTestId('input-name').value).toBe('Existing User')
      expect(screen.getByTestId('input-email').value).toBe('existing@test.com')
      expect(screen.getByTestId('input-phone_number').value).toBe('+639999999999')
    })
  })

  describe('Role Assignment', () => {
    it('renders available roles', () => {
      render(<CreateUserPageWrapper />)

      expect(screen.getByText('super admin')).toBeInTheDocument()
      expect(screen.getByText('viewer')).toBeInTheDocument()
    })

    it('shows role descriptions', () => {
      render(<CreateUserPageWrapper />)

      expect(screen.getByText('Super Admin access')).toBeInTheDocument()
      expect(screen.getByText('Viewer access')).toBeInTheDocument()
    })

    it('shows permission count for roles', () => {
      render(<CreateUserPageWrapper />)

      expect(screen.getByText('66 perms')).toBeInTheDocument()
      expect(screen.getByText('2 perms')).toBeInTheDocument()
    })

    it('shows role selection count', () => {
      render(<CreateUserPageWrapper />)

      expect(screen.getByText(/0 of 2 roles selected/)).toBeInTheDocument()
    })

    it('toggles role selection on click', async () => {
      const user = userEvent.setup()
      render(<CreateUserPageWrapper />)

      await user.click(screen.getByText('super admin'))

      expect(screen.getByText(/1 of 2 roles selected/)).toBeInTheDocument()
    })

    it('can select multiple roles', async () => {
      const user = userEvent.setup()
      render(<CreateUserPageWrapper />)

      await user.click(screen.getByText('super admin'))
      await user.click(screen.getByText('viewer'))

      expect(screen.getByText(/2 of 2 roles selected/)).toBeInTheDocument()
    })

    it('can deselect a role', async () => {
      const user = userEvent.setup()
      render(<CreateUserPageWrapper />)

      await user.click(screen.getByText('super admin'))
      expect(screen.getByText(/1 of 2 roles selected/)).toBeInTheDocument()

      await user.click(screen.getByText('super admin'))
      expect(screen.getByText(/0 of 2 roles selected/)).toBeInTheDocument()
    })

    it('shows validation error when no role is selected', async () => {
      const user = userEvent.setup()
      render(<CreateUserPageWrapper />)

      await user.type(screen.getByTestId('input-name'), 'Test')
      await user.type(screen.getByTestId('input-email'), 'test@test.com')
      await user.click(screen.getByRole('button', { name: /generate/i }))

      await user.click(screen.getByRole('button', { name: /invite user/i }))

      expect(screen.getByText('At least one role must be selected')).toBeInTheDocument()
    })

    it('pre-selects roles in edit mode', () => {
      mockSearchParams = new URLSearchParams('edit=1')
      mockEditUserData = {
        id: 1, name: 'Test', email: 'test@test.com',
        roles: [{ id: 2, name: 'viewer' }], updated_at: '2026-03-19T00:00:00Z'
      }
      render(<CreateUserPageWrapper />)

      expect(screen.getByText(/1 of 2 roles selected/)).toBeInTheDocument()
    })
  })

  describe('Form Validation', () => {
    it('shows error when name is empty', async () => {
      const user = userEvent.setup()
      render(<CreateUserPageWrapper />)

      await user.type(screen.getByTestId('input-email'), 'test@test.com')
      await user.click(screen.getByRole('button', { name: /generate/i }))
      await user.click(screen.getByText('super admin'))

      await user.click(screen.getByRole('button', { name: /invite user/i }))

      expect(screen.getByText('Name is required')).toBeInTheDocument()
    })

    it('shows error when email is empty in create mode', async () => {
      const user = userEvent.setup()
      render(<CreateUserPageWrapper />)

      await user.type(screen.getByTestId('input-name'), 'Test')
      await user.click(screen.getByRole('button', { name: /generate/i }))
      await user.click(screen.getByText('super admin'))

      await user.click(screen.getByRole('button', { name: /invite user/i }))

      expect(screen.getByText('Email is required')).toBeInTheDocument()
    })

    it('does not show email error in edit mode', async () => {
      mockSearchParams = new URLSearchParams('edit=1')
      mockEditUserData = {
        id: 1, name: 'Test', email: 'test@test.com',
        roles: [{ id: 1, name: 'super admin' }], updated_at: '2026-03-19T00:00:00Z'
      }
      const user = userEvent.setup()
      render(<CreateUserPageWrapper />)

      await user.click(screen.getByRole('button', { name: /update user/i }))

      expect(screen.queryByText('Email is required')).not.toBeInTheDocument()
    })
  })

  describe('Navigation', () => {
    it('Back to Users navigates to /users', async () => {
      const user = userEvent.setup()
      render(<CreateUserPageWrapper />)

      await user.click(screen.getByText('Back to Users'))

      expect(mockPush).toHaveBeenCalledWith('/users')
    })

    it('Cancel navigates to /users', async () => {
      const user = userEvent.setup()
      render(<CreateUserPageWrapper />)

      await user.click(screen.getByRole('button', { name: /cancel/i }))

      expect(mockPush).toHaveBeenCalledWith('/users')
    })

    it('redirects to /users after successful create', async () => {
      const user = userEvent.setup()
      render(<CreateUserPageWrapper />)

      await user.type(screen.getByTestId('input-name'), 'Test')
      await user.type(screen.getByTestId('input-email'), 'test@test.com')
      await user.click(screen.getByRole('button', { name: /generate/i }))
      await user.click(screen.getByText('super admin'))

      await user.click(screen.getByRole('button', { name: /invite user/i }))

      await waitFor(() => {
        expect(mockPush).toHaveBeenCalledWith('/users')
      }, { timeout: 2000 })
    })
  })

  describe('Toast Notifications', () => {
    it('shows success toast after create', async () => {
      const user = userEvent.setup()
      render(<CreateUserPageWrapper />)

      await user.type(screen.getByTestId('input-name'), 'New User')
      await user.type(screen.getByTestId('input-email'), 'new@test.com')
      await user.click(screen.getByRole('button', { name: /generate/i }))
      await user.click(screen.getByText('super admin'))

      await user.click(screen.getByRole('button', { name: /invite user/i }))

      await waitFor(() => {
        expect(mockShowToast).toHaveBeenCalledWith(
          expect.objectContaining({
            title: 'User created',
            description: 'New User has been created successfully.'
          })
        )
      })
    })

    it('shows success toast after update', async () => {
      mockSearchParams = new URLSearchParams('edit=1')
      mockEditUserData = {
        id: 1, name: 'Existing', email: 'existing@test.com',
        roles: [{ id: 1, name: 'super admin' }], updated_at: '2026-03-19T00:00:00Z'
      }
      const user = userEvent.setup()
      render(<CreateUserPageWrapper />)

      await user.click(screen.getByRole('button', { name: /update user/i }))

      await waitFor(() => {
        expect(mockShowToast).toHaveBeenCalledWith(
          expect.objectContaining({
            title: 'User updated',
            description: 'Existing has been updated successfully.'
          })
        )
      })
    })
  })

  describe('API Error Handling', () => {
    it('displays server validation errors', async () => {
      mockMutate.mockRejectedValueOnce({
        errors: { email: ['The email has already been taken.'] }
      })

      const user = userEvent.setup()
      render(<CreateUserPageWrapper />)

      await user.type(screen.getByTestId('input-name'), 'Test')
      await user.type(screen.getByTestId('input-email'), 'taken@test.com')
      await user.click(screen.getByRole('button', { name: /generate/i }))
      await user.click(screen.getByText('super admin'))

      await user.click(screen.getByRole('button', { name: /invite user/i }))

      await waitFor(() => {
        expect(screen.getByText('The email has already been taken.')).toBeInTheDocument()
      })
    })

    it('displays generic error message', async () => {
      mockMutate.mockRejectedValueOnce({
        message: 'Server error'
      })

      const user = userEvent.setup()
      render(<CreateUserPageWrapper />)

      await user.type(screen.getByTestId('input-name'), 'Test')
      await user.type(screen.getByTestId('input-email'), 'test@test.com')
      await user.click(screen.getByRole('button', { name: /generate/i }))
      await user.click(screen.getByText('super admin'))

      await user.click(screen.getByRole('button', { name: /invite user/i }))

      await waitFor(() => {
        expect(screen.getByText('Server error')).toBeInTheDocument()
      })
    })
  })

  describe('Submit Payload', () => {
    it('includes phone_number when provided', async () => {
      const user = userEvent.setup()
      render(<CreateUserPageWrapper />)

      await user.type(screen.getByTestId('input-name'), 'Test')
      await user.type(screen.getByTestId('input-email'), 'test@test.com')
      await user.type(screen.getByTestId('input-phone_number'), '+639123456789')
      await user.click(screen.getByRole('button', { name: /generate/i }))
      await user.click(screen.getByText('super admin'))

      await user.click(screen.getByRole('button', { name: /invite user/i }))

      await waitFor(() => {
        expect(mockMutate).toHaveBeenCalled()
      })

      expect(mockMutate.mock.calls[0][1]).toHaveProperty('phone_number', '+639123456789')
    })

    it('excludes phone_number when empty', async () => {
      const user = userEvent.setup()
      render(<CreateUserPageWrapper />)

      await user.type(screen.getByTestId('input-name'), 'Test')
      await user.type(screen.getByTestId('input-email'), 'test@test.com')
      await user.click(screen.getByRole('button', { name: /generate/i }))
      await user.click(screen.getByText('super admin'))

      await user.click(screen.getByRole('button', { name: /invite user/i }))

      await waitFor(() => {
        expect(mockMutate).toHaveBeenCalled()
      })

      expect(mockMutate.mock.calls[0][1]).not.toHaveProperty('phone_number')
    })

    it('includes role_ids as numbers', async () => {
      const user = userEvent.setup()
      render(<CreateUserPageWrapper />)

      await user.type(screen.getByTestId('input-name'), 'Test')
      await user.type(screen.getByTestId('input-email'), 'test@test.com')
      await user.click(screen.getByRole('button', { name: /generate/i }))
      await user.click(screen.getByText('super admin'))
      await user.click(screen.getByText('viewer'))

      await user.click(screen.getByRole('button', { name: /invite user/i }))

      await waitFor(() => {
        expect(mockMutate).toHaveBeenCalled()
      })

      const roleIds = mockMutate.mock.calls[0][1].role_ids
      expect(roleIds).toEqual(expect.arrayContaining([1, 2]))
      roleIds.forEach(id => expect(typeof id).toBe('number'))
    })
  })

  describe('Password Feature — Create Mode', () => {
    it('renders password card with required field', () => {
      render(<CreateUserPageWrapper />)

      expect(screen.getByTestId('form-card-Password')).toBeInTheDocument()
      expect(screen.getByTestId('form-field-Password')).toBeInTheDocument()
      expect(screen.getByTestId('input-password')).toBeInTheDocument()
      expect(screen.getByText('Password *')).toBeInTheDocument()
    })

    it('renders generate and copy buttons', () => {
      render(<CreateUserPageWrapper />)

      expect(screen.getByRole('button', { name: /generate/i })).toBeInTheDocument()
      expect(screen.getByTitle(/copy password/i)).toBeInTheDocument()
    })

    it('password input starts empty with correct placeholder', () => {
      render(<CreateUserPageWrapper />)

      const input = screen.getByTestId('input-password')
      expect(input.value).toBe('')
      expect(input.placeholder).toBe('Enter or generate a password')
    })

    it('password input type is password by default (hidden)', () => {
      render(<CreateUserPageWrapper />)

      const input = screen.getByTestId('input-password')
      expect(input.type).toBe('password')
    })

    it('generates a 14-character password on click', async () => {
      const user = userEvent.setup()
      render(<CreateUserPageWrapper />)

      await user.click(screen.getByRole('button', { name: /generate/i }))

      const input = screen.getByTestId('input-password')
      expect(input.value).toHaveLength(14)
    })

    it('generated password contains valid characters', async () => {
      const user = userEvent.setup()
      render(<CreateUserPageWrapper />)

      await user.click(screen.getByRole('button', { name: /generate/i }))

      const input = screen.getByTestId('input-password')
      const validChars = /^[a-zA-Z0-9!@#$%&*]+$/
      expect(input.value).toMatch(validChars)
    })

    it('reveals password after generate', async () => {
      const user = userEvent.setup()
      render(<CreateUserPageWrapper />)

      await user.click(screen.getByRole('button', { name: /generate/i }))

      const input = screen.getByTestId('input-password')
      expect(input.type).toBe('text')
    })

    it('toggles password visibility on eye button click', async () => {
      const user = userEvent.setup()
      render(<CreateUserPageWrapper />)

      const input = screen.getByTestId('input-password')
      expect(input.type).toBe('password')

      const toggleBtn = input.parentElement.querySelector('button')
      await user.click(toggleBtn)
      expect(input.type).toBe('text')

      await user.click(toggleBtn)
      expect(input.type).toBe('password')
    })

    it('copy button is disabled when password is empty', () => {
      render(<CreateUserPageWrapper />)

      const copyBtn = screen.getByTitle(/copy password/i)
      expect(copyBtn).toBeDisabled()
    })

    it('copy button enables after password is entered', async () => {
      const user = userEvent.setup()
      render(<CreateUserPageWrapper />)

      await user.click(screen.getByRole('button', { name: /generate/i }))

      const copyBtn = screen.getByTitle(/copied|copy password/i)
      expect(copyBtn).not.toBeDisabled()
    })

    it('copy button is clickable after password is generated', async () => {
      const user = userEvent.setup()
      render(<CreateUserPageWrapper />)

      await user.click(screen.getByRole('button', { name: /generate/i }))

      const copyBtn = screen.getByTitle(/copy password/i)
      expect(copyBtn).not.toBeDisabled()

      await user.click(copyBtn)

      await waitFor(() => {
        expect(screen.getByTitle(/copied/i)).toBeInTheDocument()
      })
    })

    it('allows manual password entry', async () => {
      const user = userEvent.setup()
      render(<CreateUserPageWrapper />)

      const input = screen.getByTestId('input-password')
      await user.type(input, 'MyManualPass1!')

      expect(input.value).toBe('MyManualPass1!')
    })

    it('shows validation error when submitting without password', async () => {
      const user = userEvent.setup()
      render(<CreateUserPageWrapper />)

      await user.type(screen.getByTestId('input-name'), 'Test User')
      await user.type(screen.getByTestId('input-email'), 'test@test.com')

      await user.click(screen.getByText('super admin'))

      const submitBtn = screen.getByRole('button', { name: /invite user/i })
      await user.click(submitBtn)

      expect(screen.getByText('Password is required')).toBeInTheDocument()
      expect(mockMutate).not.toHaveBeenCalled()
    })

    it('shows validation error for short password', async () => {
      const user = userEvent.setup()
      render(<CreateUserPageWrapper />)

      await user.type(screen.getByTestId('input-name'), 'Test User')
      await user.type(screen.getByTestId('input-email'), 'test@test.com')
      await user.type(screen.getByTestId('input-password'), 'short')

      await user.click(screen.getByText('super admin'))

      const submitBtn = screen.getByRole('button', { name: /invite user/i })
      await user.click(submitBtn)

      expect(screen.getByText('Password must be at least 8 characters')).toBeInTheDocument()
      expect(mockMutate).not.toHaveBeenCalled()
    })

    it('submits with password in payload', async () => {
      const user = userEvent.setup()
      render(<CreateUserPageWrapper />)

      await user.type(screen.getByTestId('input-name'), 'Test User')
      await user.type(screen.getByTestId('input-email'), 'test@test.com')
      await user.click(screen.getByRole('button', { name: /generate/i }))

      const generatedPassword = screen.getByTestId('input-password').value

      await user.click(screen.getByText('super admin'))

      const submitBtn = screen.getByRole('button', { name: /invite user/i })
      await user.click(submitBtn)

      await waitFor(() => {
        expect(mockMutate).toHaveBeenCalled()
      })

      const callArgs = mockMutate.mock.calls[0]
      expect(callArgs[1]).toHaveProperty('password', generatedPassword)
      expect(callArgs[1]).toHaveProperty('name', 'Test User')
      expect(callArgs[1]).toHaveProperty('email', 'test@test.com')
    })
  })

  describe('Edit Mode', () => {
    beforeEach(() => {
      mockSearchParams = new URLSearchParams('edit=1')
      mockEditUserData = {
        id: 1,
        name: 'Existing User',
        email: 'existing@test.com',
        phone_number: '+639123456789',
        roles: [{ id: 2, name: 'viewer' }],
        updated_at: '2026-03-19T00:00:00Z'
      }
    })

    it('renders Change Password card title', () => {
      render(<CreateUserPageWrapper />)

      expect(screen.getByTestId('form-card-Change Password')).toBeInTheDocument()
    })

    it('renders New Password label', () => {
      render(<CreateUserPageWrapper />)

      expect(screen.getByText('New Password')).toBeInTheDocument()
    })

    it('password placeholder says leave blank to keep current', () => {
      render(<CreateUserPageWrapper />)

      const input = screen.getByTestId('input-password')
      expect(input.placeholder).toBe('Leave blank to keep current password')
    })

    it('password is not required in edit mode', async () => {
      const user = userEvent.setup()
      render(<CreateUserPageWrapper />)

      const submitBtn = screen.getByRole('button', { name: /update user/i })
      await user.click(submitBtn)

      expect(screen.queryByText('Password is required')).not.toBeInTheDocument()
    })

    it('submits without password when left blank', async () => {
      const user = userEvent.setup()
      render(<CreateUserPageWrapper />)

      const submitBtn = screen.getByRole('button', { name: /update user/i })
      await user.click(submitBtn)

      await waitFor(() => {
        expect(mockMutate).toHaveBeenCalledWith(
          expect.any(String),
          expect.not.objectContaining({ password: expect.anything() })
        )
      })
    })

    it('submits with password when provided in edit mode', async () => {
      const user = userEvent.setup()
      render(<CreateUserPageWrapper />)

      await user.type(screen.getByTestId('input-password'), 'NewPassword1!')

      const submitBtn = screen.getByRole('button', { name: /update user/i })
      await user.click(submitBtn)

      await waitFor(() => {
        expect(mockMutate).toHaveBeenCalledWith(
          expect.any(String),
          expect.objectContaining({ password: 'NewPassword1!' })
        )
      })
    })

    it('rejects short password in edit mode', async () => {
      const user = userEvent.setup()
      render(<CreateUserPageWrapper />)

      await user.type(screen.getByTestId('input-password'), 'short')

      const submitBtn = screen.getByRole('button', { name: /update user/i })
      await user.click(submitBtn)

      expect(screen.getByText('Password must be at least 8 characters')).toBeInTheDocument()
      expect(mockMutate).not.toHaveBeenCalled()
    })

    it('shows helper text for edit mode', () => {
      render(<CreateUserPageWrapper />)

      expect(screen.getByText(/leave blank to keep the current password/i)).toBeInTheDocument()
    })
  })

  describe('generatePassword utility', () => {
    it('generates different passwords each time', async () => {
      const user = userEvent.setup()
      render(<CreateUserPageWrapper />)

      const generateBtn = screen.getByRole('button', { name: /generate/i })

      await user.click(generateBtn)
      const password1 = screen.getByTestId('input-password').value

      await user.click(generateBtn)
      const password2 = screen.getByTestId('input-password').value

      expect(password1).not.toBe(password2)
    })
  })
})

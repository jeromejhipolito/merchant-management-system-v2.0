'use client'

import { Suspense, useState, useEffect, useCallback, useRef } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import usePermissionGuard from '@/hooks/usePermissionGuard'
import AppLayout from '@/components/layout/AppLayout'
import FormCard from '@/components/ui/FormCard'
import FormField from '@/components/ui/FormField'
import FormRow from '@/components/ui/FormRow'
import { TextInput } from '@/components/ui/Input'
import Button from '@/components/ui/Button'
import Checkbox from '@/components/ui/Checkbox'
import Toast from '@/components/ui/Toast'
import useMutation from '@/hooks/useMutation'
import useList from '@/hooks/useList'
import useDetail from '@/hooks/useDetail'
import useToast from '@/hooks/useToast'
import { ENDPOINTS } from '@/lib/endpoints'

export default function CreateUserPageWrapper () {
  return (
    <Suspense fallback={<div className='p-6 text-center text-[13px] text-neutral-400'>Loading...</div>}>
      <CreateUserPage />
    </Suspense>
  )
}

function CreateUserPage () {
  const router = useRouter()
  const searchParams = useSearchParams()
  const editId = searchParams.get('edit')
  const isEditMode = !!editId
  const hasAccess = usePermissionGuard(isEditMode ? 'user.update' : 'user.create')

  const { mutate: createUser, isLoading: isCreating } = useMutation('post')
  const { mutate: updateUser, isLoading: isUpdating } = useMutation('put')
  const { data: editUserData } = useDetail(
    (id) => `${ENDPOINTS.users.detail(id)}?include=roles`,
    editId,
    { enabled: isEditMode }
  )
  const { data: availableRoles } = useList(ENDPOINTS.roles.list, { params: { 'page[size]': 100, include: 'permissions' } })
  const { toast, showToast, dismissToast } = useToast()

  const isSubmitting = isCreating || isUpdating

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [phoneNumber, setPhoneNumber] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [copied, setCopied] = useState(false)
  const [selectedRoleIds, setSelectedRoleIds] = useState(new Set())
  const [errors, setErrors] = useState({})
  const [isDirty, setIsDirty] = useState(false)
  const [lastUpdatedAt, setLastUpdatedAt] = useState(null)
  const copyTimeoutRef = useRef(null)

  const generatePassword = useCallback((length = 14) => {
    const chars = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%&*'
    const generated = Array.from({ length }, () => chars[Math.floor(Math.random() * chars.length)]).join('')
    setPassword(generated)
    setShowPassword(true)
    setIsDirty(true)
  }, [])

  const copyPassword = useCallback(() => {
    if (!password) return
    navigator.clipboard.writeText(password)
    setCopied(true)
    if (copyTimeoutRef.current) clearTimeout(copyTimeoutRef.current)
    copyTimeoutRef.current = setTimeout(() => setCopied(false), 2000)
  }, [password])

  useEffect(() => {
    if (!isDirty) return
    const handler = (e) => {
      e.preventDefault()
      e.returnValue = ''
    }
    window.addEventListener('beforeunload', handler)
    return () => window.removeEventListener('beforeunload', handler)
  }, [isDirty])

  useEffect(() => {
    if (isEditMode && editUserData) {
      setName(editUserData.name || '')
      setEmail(editUserData.email || '')
      setPhoneNumber(editUserData.phone_number || editUserData.phone || '')
      setLastUpdatedAt(editUserData.updated_at || null)

      const userRoles = editUserData.roles || []
      const roleIds = new Set(userRoles.map((r) => String(r.id)))
      setSelectedRoleIds(roleIds)
    }
  }, [isEditMode, editUserData])

  const toggleRole = useCallback((roleId) => {
    setSelectedRoleIds((prev) => {
      const next = new Set(prev)
      const key = String(roleId)
      if (next.has(key)) {
        next.delete(key)
      } else {
        next.add(key)
      }
      return next
    })
    setIsDirty(true)
  }, [])

  const handleSubmit = useCallback(async () => {
    setErrors({})

    const newErrors = {}
    if (!name.trim()) newErrors.name = 'Name is required'
    if (!isEditMode && !email.trim()) newErrors.email = 'Email is required'
    if (!isEditMode && !password.trim()) newErrors.password = 'Password is required'
    if (password.trim() && password.trim().length < 8) newErrors.password = 'Password must be at least 8 characters'
    if (selectedRoleIds.size === 0) newErrors.roles = 'At least one role must be selected'

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors)
      return
    }

    const roleIds = Array.from(selectedRoleIds).map(Number)

    try {
      if (isEditMode) {
        const payload = {
          name: name.trim(),
          role_ids: roleIds,
          ...(phoneNumber.trim() ? { phone_number: phoneNumber.trim() } : {}),
          ...(password.trim() ? { password: password.trim() } : {}),
          ...(lastUpdatedAt ? { updated_at: lastUpdatedAt } : {})
        }
        await updateUser(ENDPOINTS.users.detail(editId), payload)
        showToast({ title: 'User updated', description: `${name.trim()} has been updated successfully.` })
      } else {
        const payload = {
          name: name.trim(),
          email: email.trim(),
          password: password.trim(),
          role_ids: roleIds,
          ...(phoneNumber.trim() ? { phone_number: phoneNumber.trim() } : {})
        }
        await createUser(ENDPOINTS.users.list, payload)
        showToast({ title: 'User created', description: `${name.trim()} has been created successfully.` })
      }
      setTimeout(() => router.push('/users'), 500)
    } catch (err) {
      const responseErrors = err?.errors || err?.response?.data?.errors
      if (responseErrors) {
        setErrors(typeof responseErrors === 'object' ? responseErrors : { general: responseErrors })
      } else {
        setErrors({ general: err?.message || err?.text || 'Failed to save user' })
      }
    }
  }, [name, email, password, phoneNumber, selectedRoleIds, isEditMode, editId, createUser, updateUser, router, showToast])

  const breadcrumbs = ['Admin', 'Users & Roles', isEditMode ? 'Edit User' : 'Invite User']

  if (!hasAccess) return null

  return (
    <AppLayout breadcrumbs={breadcrumbs}>
      <div className='pb-4'>
        <button
          onClick={() => router.push('/users')}
          className='inline-flex items-center gap-1.5 text-brand-600 text-[13px] font-semibold no-underline mb-5 transition-opacity hover:opacity-75 cursor-pointer bg-transparent border-none'
        >
          <svg width='14' height='14' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2.5'><polyline points='15 18 9 12 15 6' /></svg>
          Back to Users
        </button>

        <div className='mb-6'>
          <h1 className='font-display text-[24px] font-bold text-neutral-900 mb-1'>
            {isEditMode ? 'Edit User' : 'Invite New User'}
          </h1>
          <p className='text-[14px] text-neutral-500'>
            {isEditMode
              ? 'Update user information and role assignments'
              : 'Create a new platform user with a generated password.'}
          </p>
        </div>

        {errors.general && (
          <div className='mb-4 p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-[13px]'>
            {Array.isArray(errors.general) ? errors.general[0] : errors.general}
          </div>
        )}

        <FormCard
          icon={<svg width='14' height='14' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2.5'><path d='M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2' /><circle cx='12' cy='7' r='4' /></svg>}
          title='User Information'
        >
          <FormRow cols={2}>
            <FormField label='Full Name' required>
              <TextInput
                name='name'
                placeholder='e.g., John Doe'
                value={name}
                onChange={(e) => { setName(e.target.value); setIsDirty(true) }}
                autoFocus
              />
              {errors.name && <p className='text-red-500 text-[12px] mt-1'>{Array.isArray(errors.name) ? errors.name[0] : errors.name}</p>}
            </FormField>
            <FormField label='Email Address' required={!isEditMode}>
              <TextInput
                name='email'
                type='email'
                placeholder='e.g., user@company.com'
                value={email}
                onChange={(e) => { setEmail(e.target.value); setIsDirty(true) }}
                disabled={isEditMode}
                className={isEditMode ? 'opacity-60 cursor-not-allowed' : ''}
              />
              {isEditMode && <p className='text-[11px] text-neutral-400 mt-1'>Email cannot be changed after creation</p>}
              {errors.email && <p className='text-red-500 text-[12px] mt-1'>{Array.isArray(errors.email) ? errors.email[0] : errors.email}</p>}
            </FormField>
          </FormRow>
          <FormRow cols={2}>
            <FormField label='Phone Number'>
              <TextInput
                name='phone_number'
                placeholder='e.g., +63 912 345 6789'
                value={phoneNumber}
                onChange={(e) => { setPhoneNumber(e.target.value); setIsDirty(true) }}
              />
            </FormField>
          </FormRow>
        </FormCard>

        <div className='mt-5'>
          <FormCard
            icon={<svg width='14' height='14' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2.5'><path d='M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z' /></svg>}
            title='Role Assignment'
          >
            <p className='text-[12px] text-neutral-500 mb-4'>
              Select at least one role for this user. Roles determine what the user can access and do on the platform.
            </p>
            {errors.roles && (
              <div className='mb-3 p-2.5 rounded-lg bg-red-50 border border-red-200 text-red-600 text-[12px]'>
                {errors.roles}
              </div>
            )}
            {availableRoles.length === 0
              ? (
                <div className='text-[13px] text-neutral-400 text-center py-6'>Loading roles...</div>
                )
              : (
                <div className='grid grid-cols-2 gap-2'>
                  {availableRoles.map((role) => (
                    <div
                      key={role.id}
                      className={`flex items-center gap-3 p-3 rounded-lg border transition-all cursor-pointer ${
                        selectedRoleIds.has(String(role.id))
                          ? 'border-action bg-action-light'
                          : 'border-neutral-200 bg-white hover:border-neutral-300'
                      }`}
                      onClick={() => toggleRole(role.id)}
                    >
                      <Checkbox
                        checked={selectedRoleIds.has(String(role.id))}
                        onChange={() => toggleRole(role.id)}
                      />
                      <div className='flex-1 min-w-0'>
                        <div className='text-[13px] font-semibold text-neutral-800'>{role.name}</div>
                        {role.description && (
                          <div className='text-[11px] text-neutral-400 truncate'>{role.description}</div>
                        )}
                      </div>
                      {(role.permissions_count != null || role.permissions?.length > 0) && (
                        <span className='text-[10px] text-neutral-400 flex-shrink-0'>{role.permissions_count ?? role.permissions?.length ?? 0} perms</span>
                      )}
                    </div>
                  ))}
                </div>
                )}
            <div className='mt-3 text-[12px] text-neutral-400'>
              {selectedRoleIds.size} of {availableRoles.length} roles selected
            </div>
          </FormCard>
        </div>

        <div className='mt-5'>
          <FormCard
            icon={<svg width='14' height='14' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2.5'><rect x='3' y='11' width='18' height='11' rx='2' ry='2' /><path d='M7 11V7a5 5 0 0 1 10 0v4' /></svg>}
            title={isEditMode ? 'Change Password' : 'Password'}
          >
            <div className='space-y-3'>
              <FormField label={isEditMode ? 'New Password' : 'Password'} required={!isEditMode}>
                <div className='flex items-center gap-2'>
                  <div className='relative flex-1'>
                    <TextInput
                      name='password'
                      type={showPassword ? 'text' : 'password'}
                      placeholder={isEditMode ? 'Leave blank to keep current password' : 'Enter or generate a password'}
                      value={password}
                      onChange={(e) => { setPassword(e.target.value); setIsDirty(true) }}
                    />
                    <button
                      type='button'
                      onClick={() => setShowPassword((v) => !v)}
                      className='absolute right-2.5 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-600 transition-colors bg-transparent border-none cursor-pointer p-1'
                      tabIndex={-1}
                    >
                      {showPassword
                        ? <svg width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2'><path d='M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24' /><line x1='1' y1='1' x2='23' y2='23' /></svg>
                        : <svg width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2'><path d='M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z' /><circle cx='12' cy='12' r='3' /></svg>}
                    </button>
                  </div>
                  <Button
                    type='button'
                    variant='outline'
                    onClick={() => generatePassword()}
                    className='flex-shrink-0 whitespace-nowrap'
                  >
                    Generate
                  </Button>
                  <button
                    type='button'
                    onClick={copyPassword}
                    disabled={!password}
                    className={`flex-shrink-0 p-2 rounded-lg border transition-all cursor-pointer ${
                      copied
                        ? 'bg-green-50 border-green-300 text-green-600'
                        : 'bg-white border-neutral-200 text-neutral-500 hover:border-neutral-300 hover:text-neutral-700'
                    } ${!password ? 'opacity-40 cursor-not-allowed' : ''}`}
                    title={copied ? 'Copied!' : 'Copy password'}
                  >
                    {copied
                      ? <svg width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2.5'><polyline points='20 6 9 17 4 12' /></svg>
                      : <svg width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2'><rect x='9' y='9' width='13' height='13' rx='2' ry='2' /><path d='M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1' /></svg>}
                  </button>
                </div>
                {errors.password && <p className='text-red-500 text-[12px] mt-1'>{Array.isArray(errors.password) ? errors.password[0] : errors.password}</p>}
              </FormField>
              <p className='text-[12px] text-neutral-400'>
                {isEditMode
                  ? 'Enter a new password to change it. Leave blank to keep the current password. Minimum 8 characters.'
                  : 'Generate a secure password and share it directly with the user. Minimum 8 characters.'}
              </p>
            </div>
          </FormCard>
        </div>

        <div className='flex items-center justify-between mt-8 pt-6 border-t border-neutral-200'>
          <Button variant='outline' onClick={() => router.push('/users')}>Cancel</Button>
          <Button
            variant='action'
            onClick={handleSubmit}
            loading={isSubmitting}
            icon={<svg width='13' height='13' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2' strokeLinecap='round' strokeLinejoin='round'><polyline points='20 6 9 17 4 12' /></svg>}
          >
            {isSubmitting ? 'Saving...' : isEditMode ? 'Update User' : 'Invite User'}
          </Button>
        </div>
      </div>

      <Toast toast={toast} onDismiss={dismissToast} />
    </AppLayout>
  )
}

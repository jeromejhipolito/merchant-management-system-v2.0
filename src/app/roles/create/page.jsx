'use client'
import { useRouter, useSearchParams } from 'next/navigation'
import usePermissionGuard from '@/hooks/usePermissionGuard'
import AppLayout from '@/components/layout/AppLayout'
import FormCard from '@/components/ui/FormCard'
import FormField from '@/components/ui/FormField'
import FormRow from '@/components/ui/FormRow'
import { TextInput, Select } from '@/components/ui/Input'
import Button from '@/components/ui/Button'
import React, { Suspense, useState, useEffect, useCallback } from 'react'
import useMutation from '@/hooks/useMutation'
import useList from '@/hooks/useList'
import useDetail from '@/hooks/useDetail'
import api from '@/lib/api'
import { ENDPOINTS } from '@/lib/endpoints'
import { parsePermissionGroups } from '@/lib/role-utils'

function PermCheckbox ({ checked, onChange }) {
  return (
    <div
      onClick={onChange}
      className={`w-5 h-5 rounded border-[1.5px] flex items-center justify-center cursor-pointer mx-auto transition-all ${checked ? 'bg-[#4FA968] border-[#4FA968]' : 'border-neutral-300 bg-white hover:border-[#4FA968]'}`}
    >
      {checked && <svg width='9' height='9' viewBox='0 0 24 24' fill='none' stroke='#fff' strokeWidth='3'><polyline points='20 6 9 17 4 12' /></svg>}
    </div>
  )
}

export default function CreateRolePageWrapper () {
  return (
    <Suspense fallback={<div className='p-6 text-center text-[13px] text-neutral-400'>Loading...</div>}>
      <CreateRolePage />
    </Suspense>
  )
}

function CreateRolePage () {
  const router = useRouter()
  const searchParams = useSearchParams()
  const editId = searchParams.get('edit')
  const isEditMode = !!editId
  const hasAccess = usePermissionGuard(isEditMode ? 'role.update' : 'role.create')

  const { mutate: createRole, isLoading: isCreating } = useMutation('post')
  const { mutate: updateRole, isLoading: isUpdating } = useMutation('put')
  const { data: existingRoles } = useList(ENDPOINTS.roles.list)
  const { data: editRoleData } = useDetail(ENDPOINTS.roles.detail, editId, { enabled: isEditMode })

  const isSubmitting = isCreating || isUpdating

  const [roleName, setRoleName] = useState('')
  const [roleDescription, setRoleDescription] = useState('')
  const [selectedPermissions, setSelectedPermissions] = useState(new Set())
  const [permissionGroups, setPermissionGroups] = useState([])
  const [permissionsLoading, setPermissionsLoading] = useState(true)
  const [errors, setErrors] = useState({})
  const [isDirty, setIsDirty] = useState(false)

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
    let cancelled = false
    async function fetchPermissions () {
      try {
        setPermissionsLoading(true)
        const response = await api.get(ENDPOINTS.permissions.groups)
        const rawData = response.data || response
        if (!cancelled) {
          setPermissionGroups(parsePermissionGroups(Array.isArray(rawData) ? rawData : rawData?.data || []))
        }
      } catch (err) {
        if (!cancelled) setPermissionGroups([])
      } finally {
        if (!cancelled) setPermissionsLoading(false)
      }
    }
    fetchPermissions()
    return () => { cancelled = true }
  }, [])

  useEffect(() => {
    if (isEditMode && editRoleData) {
      setRoleName(editRoleData.name || '')
      setRoleDescription(editRoleData.description || '')
      loadRolePermissions(editId)
    }
  }, [isEditMode, editRoleData, editId])

  const loadRolePermissions = useCallback(async (roleId) => {
    try {
      const response = await api.get(ENDPOINTS.roles.detail(roleId) + '?include=permissions')
      const rawData = response.data || response
      const included = rawData?.included || []
      const permNames = new Set(
        included
          .filter((item) => item.type === 'permissions')
          .map((p) => p.attributes?.name)
          .filter(Boolean)
      )
      setSelectedPermissions(permNames)
    } catch (err) {
      setSelectedPermissions(new Set())
    }
  }, [])

  const togglePermission = useCallback((permName) => {
    setSelectedPermissions((prev) => {
      const next = new Set(prev)
      if (next.has(permName)) {
        next.delete(permName)
      } else {
        next.add(permName)
      }
      return next
    })
    setIsDirty(true)
  }, [])

  const toggleGroupAll = useCallback((group) => {
    const groupPermNames = group.permissions.map((p) => p.name)
    const allSelected = groupPermNames.every((n) => selectedPermissions.has(n))
    setSelectedPermissions((prev) => {
      const next = new Set(prev)
      groupPermNames.forEach((n) => {
        if (allSelected) {
          next.delete(n)
        } else {
          next.add(n)
        }
      })
      return next
    })
  }, [selectedPermissions])

  const toggleAll = useCallback(() => {
    const allPerms = permissionGroups.flatMap((g) => g.permissions.map((p) => p.name))
    const allSelected = allPerms.every((n) => selectedPermissions.has(n))
    if (allSelected) {
      setSelectedPermissions(new Set())
    } else {
      setSelectedPermissions(new Set(allPerms))
    }
  }, [permissionGroups, selectedPermissions])

  const handleCopyPermissions = useCallback(async (roleId) => {
    if (!roleId) {
      setSelectedPermissions(new Set())
      return
    }
    await loadRolePermissions(roleId)
  }, [loadRolePermissions])

  const handleSubmit = useCallback(async () => {
    setErrors({})
    if (!roleName.trim()) {
      setErrors({ name: 'Role name is required' })
      return
    }

    const payload = {
      name: roleName.trim(),
      label: roleName.trim(),
      description: roleDescription.trim(),
      permissions: Array.from(selectedPermissions)
    }

    try {
      if (isEditMode) {
        await updateRole(ENDPOINTS.roles.detail(editId), payload)
      } else {
        await createRole(ENDPOINTS.roles.list, payload)
      }
      router.push('/roles')
    } catch (err) {
      const responseErrors = err?.errors || err?.response?.data?.errors
      if (responseErrors) {
        setErrors(typeof responseErrors === 'object' ? responseErrors : { general: responseErrors })
      } else {
        setErrors({ general: err?.message || err?.text || 'Failed to save role' })
      }
    }
  }, [roleName, roleDescription, selectedPermissions, isEditMode, editId, createRole, updateRole, router])

  const totalSelected = selectedPermissions.size
  const totalAvailable = permissionGroups.reduce((sum, g) => sum + g.permissions.length, 0)
  const allSelected = totalAvailable > 0 && totalSelected === totalAvailable

  const roleOptions = [
    { value: '', label: 'Start from scratch' },
    ...existingRoles.map((r) => ({ value: String(r.id), label: r.name }))
  ]

  if (!hasAccess) return null

  return (
    <AppLayout breadcrumbs={['Admin', 'Users & Roles', isEditMode ? 'Edit Role' : 'Create Role']}>
      <div className='pb-4'>
        <button
          onClick={() => router.push('/roles')}
          className='inline-flex items-center gap-1.5 text-brand-600 text-[13px] font-semibold no-underline mb-5 transition-opacity hover:opacity-75 cursor-pointer bg-transparent border-none'
        >
          <svg width='14' height='14' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2.5'><polyline points='15 18 9 12 15 6' /></svg>
          Back to Roles
        </button>

        <div className='mb-6'>
          <h1 className='font-display text-[24px] font-bold text-neutral-900 mb-1'>{isEditMode ? 'Edit Role' : 'Create New Role'}</h1>
          <p className='text-[14px] text-neutral-500'>{isEditMode ? 'Update role name, description, and permissions' : 'Define a role with specific permissions for your admin users'}</p>
        </div>

        {errors.general && (
          <div className='mb-4 p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-[13px]'>{errors.general}</div>
        )}

        <FormCard
          icon={<svg width='14' height='14' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2.5'><path d='M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2' /><circle cx='12' cy='7' r='4' /></svg>}
          title='Role Information'
        >
          <FormRow cols={3}>
            <FormField label='Role Name' required helper='Letters, numbers, and spaces only. Special characters will be removed.'>
              <TextInput
                name='name'
                placeholder='e.g., Moderator'
                value={roleName}
                onChange={(e) => { setRoleName(e.target.value); setIsDirty(true) }}
                autoFocus
              />
              {errors.name && <p className='text-red-500 text-[12px] mt-1'>{Array.isArray(errors.name) ? errors.name[0] : errors.name}</p>}
            </FormField>
            <div className='col-span-2'>
              <FormField label='Description'>
                <TextInput
                  name='description'
                  placeholder='Describe what this role can do...'
                  value={roleDescription}
                  onChange={(e) => { setRoleDescription(e.target.value); setIsDirty(true) }}
                />
              </FormField>
            </div>
          </FormRow>
          {!isEditMode && (
            <FormRow cols={1}>
              <FormField label='Copy Permissions From'>
                <div className='max-w-[360px]'>
                  <Select
                    options={roleOptions}
                    onChange={(e) => handleCopyPermissions(e.target.value)}
                  />
                  <div className='flex items-start gap-1.5 mt-2 text-[12px] text-neutral-500'>
                    <svg width='13' height='13' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2' className='flex-shrink-0 mt-0.5'><circle cx='12' cy='12' r='10' /><line x1='12' y1='8' x2='12' y2='12' /><line x1='12' y1='16' x2='12.01' y2='16' /></svg>
                    Select an existing role to clone its permissions as a starting point. You can then adjust below.
                  </div>
                </div>
              </FormField>
            </FormRow>
          )}
        </FormCard>

        <div className='mt-5 bg-white border border-neutral-200 rounded-xl shadow-sm overflow-hidden'>
          <div className='p-6 pb-0'>
            <div className='flex items-center justify-between mb-2'>
              <div className='flex items-center gap-2.5'>
                <div className='w-7 h-7 rounded-lg bg-[#E8F5EC] flex items-center justify-center text-[#4FA968]'>
                  <svg width='14' height='14' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2.5'><rect x='3' y='11' width='18' height='11' rx='2' ry='2' /><path d='M7 11V7a5 5 0 0 1 10 0v4' /></svg>
                </div>
                <span className='font-display text-[14px] font-semibold text-neutral-900'>Permissions Matrix</span>
              </div>
              <div className='flex items-center gap-3'>
                <span className='inline-flex items-center px-2.5 py-1 rounded-full text-[12px] font-semibold bg-[#DBEAFE] text-[#1D4ED8]'>{totalSelected} of {totalAvailable} permissions selected</span>
                <button
                  onClick={toggleAll}
                  className='flex items-center gap-1.5 text-[12px] text-neutral-600 cursor-pointer hover:text-neutral-900 bg-transparent border-none'
                >
                  <div className={`w-4 h-4 border-[1.5px] rounded flex items-center justify-center ${allSelected ? 'bg-[#4FA968] border-[#4FA968]' : 'border-[#4FA968]'}`}>
                    {allSelected && <svg width='8' height='8' viewBox='0 0 24 24' fill='none' stroke='#fff' strokeWidth='3'><polyline points='20 6 9 17 4 12' /></svg>}
                  </div>
                  {allSelected ? 'Deselect All' : 'Select All'}
                </button>
              </div>
            </div>
            <p className='text-[12px] text-neutral-500 mb-4'>Configure exactly what this role can do. Use the category toggles to expand/collapse each section.</p>
          </div>

          {permissionsLoading ? (
            <div className='p-6 text-center text-[13px] text-neutral-400'>Loading permissions...</div>
          ) : permissionGroups.length === 0 ? (
            <div className='p-6 text-center text-[13px] text-neutral-400'>No permission groups available</div>
          ) : (
            <div className='overflow-x-auto'>
              <table className='w-full border-collapse'>
                <thead>
                  <tr className='bg-neutral-50'>
                    <th className='text-left text-[11px] font-semibold uppercase tracking-[0.5px] text-neutral-500 py-3 px-6 border-b border-neutral-200'>Permission</th>
                    <th className='text-center text-[11px] font-semibold uppercase tracking-[0.5px] text-neutral-500 py-3 px-4 border-b border-neutral-200 w-[100px]'>Enabled</th>
                  </tr>
                </thead>
                <tbody>
                  {permissionGroups.map((group) => {
                    const groupPermNames = group.permissions.map((p) => p.name)
                    const groupAllSelected = groupPermNames.length > 0 && groupPermNames.every((n) => selectedPermissions.has(n))
                    const groupSomeSelected = groupPermNames.some((n) => selectedPermissions.has(n))
                    const groupSelectedCount = groupPermNames.filter((n) => selectedPermissions.has(n)).length
                    return (
                      <React.Fragment key={group.id + '-group'}>
                        <tr className='bg-neutral-50'>
                          <td colSpan={2} className='py-2.5 px-6 border-b border-neutral-200'>
                            <div className='flex items-center gap-2.5'>
                              <div
                                onClick={() => toggleGroupAll(group)}
                                className={`w-4 h-4 rounded border-[1.5px] flex items-center justify-center cursor-pointer ${groupAllSelected ? 'bg-[#4FA968] border-[#4FA968]' : groupSomeSelected ? 'border-neutral-400 bg-white' : 'border-neutral-300 bg-white'}`}
                              >
                                {groupAllSelected ? (
                                  <svg width='8' height='8' viewBox='0 0 24 24' fill='none' stroke='#fff' strokeWidth='3'><polyline points='20 6 9 17 4 12' /></svg>
                                ) : groupSomeSelected ? (
                                  <svg width='8' height='8' viewBox='0 0 24 24' fill='none' stroke='#717876' strokeWidth='3'><line x1='5' y1='12' x2='19' y2='12' /></svg>
                                ) : null}
                              </div>
                              <span className='text-[13px] font-semibold text-neutral-700'>{group.name}</span>
                              <span className='ml-auto text-[11px] text-neutral-500'>{groupSelectedCount} of {group.permissions.length} selected</span>
                            </div>
                          </td>
                        </tr>
                        {group.permissions.map((perm) => (
                          <tr key={perm.id} className='hover:bg-neutral-50'>
                            <td className='py-3 px-6 pl-12 border-b border-neutral-100 text-[13px] text-neutral-700'>
                              <div>{perm.label || perm.name}</div>
                              {perm.description && <div className='text-[11px] text-neutral-400 mt-0.5'>{perm.description}</div>}
                            </td>
                            <td className='py-3 px-4 border-b border-neutral-100 text-center'>
                              <PermCheckbox
                                checked={selectedPermissions.has(perm.name)}
                                onChange={() => togglePermission(perm.name)}
                              />
                            </td>
                          </tr>
                        ))}
                      </React.Fragment>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {errors.permissions && (
          <p className='text-red-500 text-[12px] mt-2'>{Array.isArray(errors.permissions) ? errors.permissions[0] : errors.permissions}</p>
        )}

        <div className='flex items-center justify-between mt-8 pt-6 border-t border-neutral-200'>
          <Button variant='outline' onClick={() => router.push('/roles')}>Cancel</Button>
          <Button
            variant='action'
            onClick={handleSubmit}
            loading={isSubmitting}
            icon={<svg width='13' height='13' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2' strokeLinecap='round' strokeLinejoin='round'><polyline points='20 6 9 17 4 12' /></svg>}
          >
            {isSubmitting ? 'Saving...' : isEditMode ? 'Update Role' : 'Create Role'}
          </Button>
        </div>
      </div>
    </AppLayout>
  )
}

'use client'

import React, { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import AppLayout from '@/components/layout/AppLayout'
import Button from '@/components/ui/Button'
import useDetail from '@/hooks/useDetail'
import useMutation from '@/hooks/useMutation'
import { ENDPOINTS } from '@/lib/endpoints'
import api from '@/lib/api'
import Modal from '@/components/ui/Modal'
import PageSkeleton from '@/components/ui/PageSkeleton'
import ActivityTimeline from '@/components/ui/ActivityTimeline'
import { parsePermissionGroups, parseRolePermissions, formatDate } from '@/lib/role-utils'

function CheckIcon () {
  return (
    <div className='w-6 h-6 rounded-full bg-[#DCFCE7] flex items-center justify-center mx-auto'>
      <svg width='11' height='11' viewBox='0 0 24 24' fill='none' stroke='#16A34A' strokeWidth='2.5' strokeLinecap='round' strokeLinejoin='round'><polyline points='20 6 9 17 4 12' /></svg>
    </div>
  )
}

function DenyIcon () {
  return (
    <div className='w-6 h-6 rounded-full bg-neutral-100 flex items-center justify-center mx-auto'>
      <svg width='11' height='11' viewBox='0 0 24 24' fill='none' stroke='#D1D5D4' strokeWidth='2.5' strokeLinecap='round' strokeLinejoin='round'><line x1='5' y1='12' x2='19' y2='12' /></svg>
    </div>
  )
}

export default function RoleDetailPage () {
  const { id } = useParams()
  const router = useRouter()
  const { data: role, isLoading, error } = useDetail(ENDPOINTS.roles.detail, id)
  const { mutate: deleteRole } = useMutation('delete')

  const [permissionGroups, setPermissionGroups] = useState([])
  const [rolePermissionNames, setRolePermissionNames] = useState(new Set())
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)
  const [assignedUsers, setAssignedUsers] = useState([])
  const [usersLoading, setUsersLoading] = useState(false)
  const [isDuplicating, setIsDuplicating] = useState(false)

  useEffect(() => {
    if (!id) return

    api.get(ENDPOINTS.permissions.groups).then((res) => {
      const rawGroups = res?.data?.data || res?.data || []
      setPermissionGroups(parsePermissionGroups(rawGroups))
    }).catch(() => {})

    api.get(ENDPOINTS.roles.detail(id) + '?include=permissions').then((res) => {
      const included = res?.data?.included || res?.included || []
      setRolePermissionNames(parseRolePermissions(included))
    }).catch(() => {})
  }, [id])

  useEffect(() => {
    if (!role?.name) return
    setUsersLoading(true)
    api.get(ENDPOINTS.users.list + '?filter[role]=' + encodeURIComponent(role.name))
      .then((res) => {
        const users = res?.data || res || []
        setAssignedUsers(Array.isArray(users) ? users : [])
      })
      .catch(() => setAssignedUsers([]))
      .finally(() => setUsersLoading(false))
  }, [role?.name])

  const totalPermissions = role?.permissions_count ?? 0
  const totalAvailable = permissionGroups.reduce((sum, g) => sum + g.permissions.length, 0)
  const usagePercent = totalAvailable > 0 ? ((totalPermissions / totalAvailable) * 100).toFixed(1) : 0

  const handleDelete = () => {
    setShowDeleteModal(true)
  }

  const confirmDelete = async () => {
    setIsDeleting(true)
    try {
      await deleteRole(ENDPOINTS.roles.detail(id))
      router.push('/roles')
    } catch (err) {
      setShowDeleteModal(false)
      setIsDeleting(false)
    }
  }

  const handleEditPermissions = () => {
    router.push(`/roles/create?edit=${id}`)
  }

  const handleDuplicate = async () => {
    if (!role) return
    setIsDuplicating(true)
    try {
      const permsRes = await api.get(ENDPOINTS.roles.detail(id) + '?include=permissions')
      const included = permsRes?.data?.included || permsRes?.included || []
      const permNames = included
        .filter((item) => item.type === 'permissions')
        .map((item) => item.attributes?.name || item.name)
        .filter(Boolean)

      const payload = {
        name: `${role.name} (Copy)`,
        label: `${role.name} (Copy)`,
        description: role.description || '',
        permissions: permNames
      }
      await api.post(ENDPOINTS.roles.list, payload)
      router.push('/roles')
    } catch (err) {
      setIsDuplicating(false)
    }
  }

  if (isLoading) {
    return (
      <AppLayout breadcrumbs={['Admin', 'Users & Roles', 'Role Detail']}>
        <PageSkeleton />
      </AppLayout>
    )
  }

  if (!isLoading && (error || !role)) {
    return (
      <AppLayout breadcrumbs={['Admin', 'Users & Roles', 'Role Detail']}>
        <div className='pb-4'>
          <button
            onClick={() => router.push('/roles')}
            className='inline-flex items-center gap-1.5 text-brand-600 text-[13px] font-semibold bg-transparent border-none cursor-pointer mb-5 transition-opacity hover:opacity-75 p-0'
          >
            <svg width='14' height='14' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2.5'><polyline points='15 18 9 12 15 6' /></svg>
            Back to Roles
          </button>
          <div className='bg-surface-base border border-neutral-200 rounded-xl p-8 text-center'>
            <div className='text-[14px] font-semibold text-red-600 mb-1'>{error?.status === 403 ? 'Access Denied' : 'Role not found'}</div>
            <div className='text-[13px] text-neutral-500'>{error?.message || 'The role you are looking for does not exist or has been removed.'}</div>
          </div>
        </div>
      </AppLayout>
    )
  }

  return (
    <AppLayout breadcrumbs={['Admin', 'Users & Roles', 'Role Detail']}>
      <div className='pb-4'>
        <button
          onClick={() => router.push('/roles')}
          className='inline-flex items-center gap-1.5 text-brand-600 text-[13px] font-semibold bg-transparent border-none cursor-pointer mb-5 transition-opacity hover:opacity-75 p-0'
        >
          <svg width='14' height='14' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2.5'><polyline points='15 18 9 12 15 6' /></svg>
          Back to Roles
        </button>

        <div className='flex items-start justify-between mb-7 gap-4'>
          <div className='flex flex-col gap-2'>
            <h1 className='font-display text-[26px] font-bold text-neutral-900 leading-tight'>{role?.name ?? '—'}</h1>
            <div className='flex items-center gap-2.5 flex-wrap'>
              <span className='text-[12px] text-neutral-500'>{role?.users_count ?? 0} users assigned</span>
              <span className='text-neutral-300 text-[12px]'>·</span>
              <span className='text-[12px] text-neutral-500'>{totalPermissions} of {totalAvailable} permissions</span>
            </div>
          </div>
          <div className='flex items-center gap-2 flex-shrink-0'>
            <Button
              variant='action'
              onClick={handleEditPermissions}
              icon={<svg width='13' height='13' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='1.8' strokeLinecap='round' strokeLinejoin='round'><path d='M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7' /><path d='M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4z' /></svg>}
            >
              Edit Permissions
            </Button>
            <Button variant='outline' onClick={handleDuplicate} loading={isDuplicating}>Duplicate Role</Button>
            <button
              onClick={handleDelete}
              className='inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-[13px] font-semibold bg-transparent text-red-600 border border-red-500 cursor-pointer transition-all hover:bg-red-50'
            >
              <svg width='13' height='13' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='1.8' strokeLinecap='round' strokeLinejoin='round'><polyline points='3 6 5 6 21 6' /><path d='M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2' /></svg>
              Delete
            </button>
          </div>
        </div>

        <div className='grid grid-cols-2 gap-5 mb-5'>
          <div className='bg-white border border-neutral-200 rounded-xl p-6 shadow-sm'>
            <div className='flex items-center justify-between mb-5'>
              <span className='font-display text-[14px] font-semibold text-neutral-900'>Role Information</span>
              <button
                onClick={handleEditPermissions}
                className='text-[12px] font-semibold text-brand-600 hover:text-brand-700 bg-transparent border-none cursor-pointer p-0'
              >
                Edit
              </button>
            </div>
            <div className='grid grid-cols-2 gap-4'>
              <div>
                <div className='text-[11px] font-semibold uppercase tracking-[0.5px] text-neutral-400 mb-1'>Role Name</div>
                <div className='text-[16px] font-bold text-neutral-900'>{role?.name ?? '—'}</div>
              </div>
              <div>
                <div className='text-[11px] font-semibold uppercase tracking-[0.5px] text-neutral-400 mb-1'>Guard</div>
                <div className='font-mono text-[12px] text-neutral-700'>{role?.guard_name ?? 'web'}</div>
              </div>
              <div className='col-span-2'>
                <div className='text-[11px] font-semibold uppercase tracking-[0.5px] text-neutral-400 mb-1'>Description</div>
                <div className='text-[13px] text-neutral-600'>{role?.description ?? '—'}</div>
              </div>
              <div>
                <div className='text-[11px] font-semibold uppercase tracking-[0.5px] text-neutral-400 mb-1'>Created</div>
                <div className='text-[14px] text-neutral-900'>{formatDate(role?.created_at)}</div>
              </div>
              <div>
                <div className='text-[11px] font-semibold uppercase tracking-[0.5px] text-neutral-400 mb-1'>Last Modified</div>
                <div className='text-[14px] text-neutral-900'>{formatDate(role?.updated_at)}</div>
              </div>
            </div>
          </div>

          <div className='bg-white border border-neutral-200 rounded-xl p-6 shadow-sm'>
            <div className='flex items-center justify-between mb-5'>
              <span className='font-display text-[14px] font-semibold text-neutral-900'>Assigned Users ({role?.users_count ?? 0})</span>
              {(role?.users_count ?? 0) > 0 && (
                <button
                  onClick={() => router.push(`/users?role=${encodeURIComponent(role?.name || '')}`)}
                  className='text-[12px] font-semibold text-brand-600 hover:text-brand-700 bg-transparent border-none cursor-pointer p-0'
                >
                  Manage
                </button>
              )}
            </div>
            {usersLoading
              ? (
                <div className='text-[13px] text-neutral-400 text-center py-4'>Loading users...</div>
                )
              : assignedUsers.length === 0
                ? (
                  <div className='text-[13px] text-neutral-400 text-center py-4'>No users assigned</div>
                  )
                : (
                  <div className='divide-y divide-neutral-100'>
                    {assignedUsers.slice(0, 5).map((user) => {
                      const name = user.name || user.first_name || user.email || '—'
                      const email = user.email || ''
                      const initial = (name[0] || '?').toUpperCase()
                      return (
                        <div key={user.id} className='flex items-center gap-3 py-2.5'>
                          <div className='w-8 h-8 rounded-full bg-gradient-to-br from-brand-400 to-brand-600 flex items-center justify-center text-white text-[12px] font-semibold flex-shrink-0'>
                            {initial}
                          </div>
                          <div className='flex-1 min-w-0'>
                            <div className='text-[13px] text-neutral-700 font-medium truncate'>{name}</div>
                            {email && <div className='text-[12px] text-neutral-500 truncate'>{email}</div>}
                          </div>
                        </div>
                      )
                    })}
                    {(assignedUsers.length > 5 || (role?.users_count ?? 0) > 5) && (
                      <button
                        onClick={() => router.push(`/users?role=${encodeURIComponent(role?.name || '')}`)}
                        className='w-full text-center py-3 text-[12px] font-semibold text-brand-600 hover:text-brand-700 bg-transparent border-none cursor-pointer'
                      >
                        View all {role?.users_count ?? assignedUsers.length} users &rarr;
                      </button>
                    )}
                  </div>
                  )}
          </div>
        </div>

        <div className='bg-white border border-neutral-200 rounded-xl shadow-sm overflow-hidden'>
          <div className='p-6 pb-4'>
            <div className='flex items-center justify-between mb-4'>
              <span className='font-display text-[14px] font-semibold text-neutral-900'>Permissions Matrix</span>
              <div className='flex items-center gap-3'>
                <span className='inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-semibold bg-[#DBEAFE] text-[#1D4ED8]'>{totalPermissions} of {totalAvailable} permissions enabled</span>
                <Button
                  variant='action'
                  onClick={handleEditPermissions}
                  icon={<svg width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2' strokeLinecap='round' strokeLinejoin='round'><path d='M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7' /><path d='M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4z' /></svg>}
                >
                  Edit
                </Button>
              </div>
            </div>
            <div className='flex items-center gap-4'>
              <div>
                <div className='font-display text-[36px] font-bold text-brand-700 leading-none'>{totalPermissions}</div>
              </div>
              <div>
                <div className='text-[13px] text-neutral-700 font-semibold'>of {totalAvailable} permissions enabled</div>
                <div className='text-[12px] text-neutral-500'>{usagePercent}% of available permissions granted to this role</div>
              </div>
              <div className='ml-auto flex gap-4'>
                <div className='flex items-center gap-1.5 text-[12px] text-neutral-600'>
                  <svg width='14' height='14' viewBox='0 0 24 24' fill='none' stroke='#16A34A' strokeWidth='2.5' strokeLinecap='round' strokeLinejoin='round'><polyline points='20 6 9 17 4 12' /></svg>
                  Granted
                </div>
                <div className='flex items-center gap-1.5 text-[12px] text-neutral-600'>
                  <svg width='14' height='14' viewBox='0 0 24 24' fill='none' stroke='#D1D5D4' strokeWidth='2.5' strokeLinecap='round' strokeLinejoin='round'><line x1='5' y1='12' x2='19' y2='12' /></svg>
                  Denied
                </div>
              </div>
            </div>
          </div>
          {permissionGroups.length === 0
            ? (
              <div className='p-6 text-center text-[13px] text-neutral-400'>No permissions configured</div>
              )
            : (
              <div className='overflow-x-auto'>
                <table className='w-full border-collapse'>
                  <thead>
                    <tr className='bg-neutral-50'>
                      <th className='text-left text-[11px] font-semibold uppercase tracking-[0.5px] text-neutral-500 py-3 px-6 border-b border-neutral-200 min-w-[280px]'>Permission</th>
                      <th className='text-center text-[11px] font-semibold uppercase tracking-[0.5px] text-neutral-500 py-3 px-4 border-b border-neutral-200 w-[100px]'>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {permissionGroups.map((group) => {
                      const enabledCount = group.permissions.filter((p) => rolePermissionNames.has(p.name)).length
                      return (
                        <React.Fragment key={group.id ?? group.name}>
                          <tr className='bg-neutral-50'>
                            <td colSpan={2} className='py-2.5 px-6 border-b border-neutral-200'>
                              <div className='flex items-center gap-2'>
                                <span className='text-[12px] font-semibold text-neutral-700'>{group.name}</span>
                                <span className='ml-auto text-[11px] text-neutral-500'>{enabledCount} / {group.permissions.length} enabled</span>
                              </div>
                            </td>
                          </tr>
                          {group.permissions.map((perm) => (
                            <tr key={perm.name} className='hover:bg-neutral-50'>
                              <td className='py-3 px-6 border-b border-neutral-100 pl-10'>
                                <div className='text-[13px] text-neutral-700 font-mono text-[12px]'>{perm.name}</div>
                                {perm.description && <div className='text-[11px] text-neutral-400 mt-0.5'>{perm.description}</div>}
                              </td>
                              <td className='py-3 px-4 border-b border-neutral-100 text-center'>
                                {rolePermissionNames.has(perm.name) ? <CheckIcon /> : <DenyIcon />}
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

        <div className='bg-white border border-neutral-200 rounded-xl p-6 shadow-sm mt-6'>
          <div className='text-[14px] font-semibold text-neutral-900 mb-4 font-display'>Activity History</div>
          <ActivityTimeline modelType='role' modelId={id} maxItems={10} />
        </div>
      </div>
      <Modal
        open={showDeleteModal}
        onClose={() => setShowDeleteModal(false)}
        onConfirm={confirmDelete}
        isLoading={isDeleting}
        variant='delete'
        title={`Delete "${role?.name}"?`}
        message={`Are you sure you want to delete this role?${(role?.users_count ?? 0) > 0 ? ` ${role.users_count} user(s) currently have this role assigned.` : ''} This action cannot be undone.`}
        consequences={[
          ...((role?.users_count ?? 0) > 0 ? [`${role.users_count} user(s) will lose this role's permissions`] : []),
          ...(rolePermissionNames.size > 0 ? [`${rolePermissionNames.size} permission assignment(s) will be removed`] : [])
        ]}
      />
    </AppLayout>
  )
}

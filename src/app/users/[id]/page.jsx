'use client'

import { useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import AppLayout from '@/components/layout/AppLayout'
import Button from '@/components/ui/Button'
import Modal from '@/components/ui/Modal'
import Toast from '@/components/ui/Toast'
import useDetail from '@/hooks/useDetail'
import useToast from '@/hooks/useToast'
import { ENDPOINTS } from '@/lib/endpoints'
import api from '@/lib/api'
import { getInitials, getRoleName, getUserStatus, formatDate } from '@/lib/user-utils'
import ActivityTimeline from '@/components/ui/ActivityTimeline'

const avatarGradients = [
  'bg-gradient-to-br from-action to-brand-600',
  'bg-gradient-to-br from-blue-500 to-blue-700',
  'bg-gradient-to-br from-pink-400 to-pink-700',
  'bg-gradient-to-br from-amber-400 to-amber-600',
  'bg-gradient-to-br from-purple-400 to-purple-700',
  'bg-gradient-to-br from-teal-400 to-teal-700',
]

function getAvatarGradient (initials) {
  if (!initials) return avatarGradients[0]
  const code = initials.split('').reduce((acc, c) => acc + c.charCodeAt(0), 0)
  return avatarGradients[code % avatarGradients.length]
}

const statusBadgeStyles = {
  active: 'bg-success-light text-success border-success/20',
  inactive: 'bg-neutral-100 text-neutral-500 border-neutral-200',
  locked: 'bg-error/10 text-error border-error/20',
}

export default function UserDetailPage () {
  const { id } = useParams()
  const router = useRouter()
  const { data: user, isLoading, error } = useDetail(
    (uid) => `${ENDPOINTS.users.detail(uid)}?include=roles`,
    id
  )
  const [showResetModal, setShowResetModal] = useState(false)
  const [isResetting, setIsResetting] = useState(false)
  const { toast, showToast, dismissToast } = useToast()

  const initials = getInitials(user?.name)
  const role = getRoleName(user || {})
  const status = getUserStatus(user || {})
  const roles = user?.roles || []

  const handleResetPassword = async () => {
    setIsResetting(true)
    try {
      await api.post(ENDPOINTS.users.resetPassword(id))
      setShowResetModal(false)
      showToast({ title: 'Password reset', description: 'A new password has been sent to the user\'s email.' })
    } catch (err) {
      setShowResetModal(false)
      showToast({ title: 'Reset failed', description: err?.message || 'Could not reset password.', variant: 'error' })
    } finally {
      setIsResetting(false)
    }
  }

  if (isLoading) {
    return (
      <AppLayout breadcrumbs={['Admin', 'Users & Roles', 'User Detail']}>
        <div className='p-7 px-8'>
          <div className='animate-pulse space-y-6'>
            <div className='h-4 w-24 bg-neutral-200 rounded' />
            <div className='h-8 w-64 bg-neutral-200 rounded' />
            <div className='grid grid-cols-2 gap-5'>
              <div className='h-64 bg-neutral-200 rounded-xl' />
              <div className='h-64 bg-neutral-200 rounded-xl' />
            </div>
          </div>
        </div>
      </AppLayout>
    )
  }

  if (error || !user) {
    return (
      <AppLayout breadcrumbs={['Admin', 'Users & Roles', 'User Detail']}>
        <div className='p-7 px-8'>
          <button
            onClick={() => router.push('/users')}
            className='inline-flex items-center gap-1.5 text-brand-600 text-[13px] font-semibold bg-transparent border-none cursor-pointer mb-5 transition-opacity hover:opacity-75 p-0'
          >
            <svg width='14' height='14' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2.5'><polyline points='15 18 9 12 15 6' /></svg>
            Back to Users
          </button>
          <div className='bg-surface-base border border-neutral-200 rounded-xl p-8 text-center'>
            <div className='text-[14px] font-semibold text-red-600 mb-1'>{error?.status === 403 ? 'Access Denied' : 'User not found'}</div>
            <div className='text-[13px] text-neutral-500'>{error?.message || 'The user you are looking for does not exist or has been removed.'}</div>
          </div>
        </div>
      </AppLayout>
    )
  }

  return (
    <AppLayout breadcrumbs={['Admin', 'Users & Roles', 'User Detail']}>
      <div className='pb-4'>
        <button
          onClick={() => router.push('/users')}
          className='inline-flex items-center gap-1.5 text-brand-600 text-[13px] font-semibold bg-transparent border-none cursor-pointer mb-5 transition-opacity hover:opacity-75 p-0'
        >
          <svg width='14' height='14' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2.5'><polyline points='15 18 9 12 15 6' /></svg>
          Back to Users
        </button>

        <div className='flex items-start justify-between mb-7 gap-4'>
          <div className='flex items-center gap-4'>
            <div className={`w-16 h-16 rounded-full flex items-center justify-center text-[22px] font-bold text-white font-display ${getAvatarGradient(initials)}`}>
              {initials}
            </div>
            <div className='flex flex-col gap-1.5'>
              <h1 className='font-display text-[26px] font-bold text-neutral-900 leading-tight'>{user.name}</h1>
              <div className='flex items-center gap-2.5 flex-wrap'>
                {role && (
                  <span className='inline-flex items-center text-[11px] font-semibold px-2.5 py-1 rounded-full bg-action-light text-action'>
                    {role}
                  </span>
                )}
                <span className={`inline-flex items-center text-[11px] font-semibold px-2.5 py-1 rounded-full border capitalize ${statusBadgeStyles[status] || statusBadgeStyles.inactive}`}>
                  {status}
                </span>
              </div>
            </div>
          </div>
          <div className='flex items-center gap-2 flex-shrink-0'>
            <Button
              variant='action'
              onClick={() => router.push(`/users/create?edit=${id}`)}
              icon={<svg width='13' height='13' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='1.8' strokeLinecap='round' strokeLinejoin='round'><path d='M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7' /><path d='M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4z' /></svg>}
            >
              Edit User
            </Button>
            <Button
              variant='outline'
              onClick={() => setShowResetModal(true)}
              icon={<svg width='13' height='13' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='1.8' strokeLinecap='round' strokeLinejoin='round'><rect x='3' y='11' width='18' height='11' rx='2' /><path d='M7 11V7a5 5 0 0 1 10 0v4' /></svg>}
            >
              Reset Password
            </Button>
          </div>
        </div>

        <div className='grid grid-cols-2 gap-5 mb-5'>
          <div className='bg-white border border-neutral-200 rounded-xl p-6 shadow-sm'>
            <div className='flex items-center justify-between mb-5'>
              <span className='font-display text-[14px] font-semibold text-neutral-900'>User Information</span>
              <button
                onClick={() => router.push(`/users/create?edit=${id}`)}
                className='text-[12px] font-semibold text-brand-600 hover:text-brand-700 bg-transparent border-none cursor-pointer p-0'
              >
                Edit
              </button>
            </div>
            <div className='grid grid-cols-2 gap-4'>
              <div>
                <div className='text-[11px] font-semibold uppercase tracking-[0.5px] text-neutral-400 mb-1'>Full Name</div>
                <div className='text-[16px] font-bold text-neutral-900'>{user.name || '—'}</div>
              </div>
              <div>
                <div className='text-[11px] font-semibold uppercase tracking-[0.5px] text-neutral-400 mb-1'>Email</div>
                <div className='text-[14px] text-neutral-700'>{user.email || '—'}</div>
              </div>
              <div>
                <div className='text-[11px] font-semibold uppercase tracking-[0.5px] text-neutral-400 mb-1'>Status</div>
                <div className='flex items-center gap-1.5'>
                  <span className={`w-[7px] h-[7px] rounded-full ${status === 'active' ? 'bg-success' : status === 'locked' ? 'bg-error' : 'bg-neutral-300'}`} />
                  <span className='text-[14px] text-neutral-900 capitalize'>{status}</span>
                </div>
              </div>
              <div>
                <div className='text-[11px] font-semibold uppercase tracking-[0.5px] text-neutral-400 mb-1'>Email Verified</div>
                <div className='text-[14px] text-neutral-900'>
                  {user.email_verified_at
                    ? (
                      <span className='inline-flex items-center gap-1 text-success'>
                        <svg width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2.5'><polyline points='20 6 9 17 4 12' /></svg>
                        {formatDate(user.email_verified_at)}
                      </span>
                      )
                    : <span className='text-neutral-400'>Not verified</span>}
                </div>
              </div>
              <div>
                <div className='text-[11px] font-semibold uppercase tracking-[0.5px] text-neutral-400 mb-1'>Created</div>
                <div className='text-[14px] text-neutral-900'>{formatDate(user.created_at)}</div>
              </div>
              <div>
                <div className='text-[11px] font-semibold uppercase tracking-[0.5px] text-neutral-400 mb-1'>Last Login</div>
                <div className='text-[14px] text-neutral-900'>{formatDate(user.last_login_at || user.last_login)}</div>
              </div>
              <div>
                <div className='text-[11px] font-semibold uppercase tracking-[0.5px] text-neutral-400 mb-1'>2FA</div>
                <div className='text-[14px] text-neutral-900'>
                  {user.two_factor_enabled || user.two_fa_enabled
                    ? (
                      <span className='inline-flex items-center gap-1 text-success font-semibold'>
                        <svg width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2.5'><path d='M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z' /></svg>
                        Enabled
                      </span>
                      )
                    : <span className='text-neutral-400'>Disabled</span>}
                </div>
              </div>
            </div>
          </div>

          <div className='bg-white border border-neutral-200 rounded-xl p-6 shadow-sm'>
            <div className='flex items-center justify-between mb-5'>
              <span className='font-display text-[14px] font-semibold text-neutral-900'>Assigned Roles ({roles.length})</span>
              <button
                onClick={() => router.push(`/users/create?edit=${id}`)}
                className='text-[12px] font-semibold text-brand-600 hover:text-brand-700 bg-transparent border-none cursor-pointer p-0'
              >
                Manage
              </button>
            </div>
            {roles.length === 0
              ? (
                <div className='text-[13px] text-neutral-400 text-center py-8'>No roles assigned</div>
                )
              : (
                <div className='flex flex-col gap-2'>
                  {roles.map((r) => {
                    const roleName = r.name || r.attributes?.name || r
                    return (
                      <div key={r.id || roleName} className='flex items-center gap-3 p-3 bg-neutral-50 rounded-lg'>
                        <div className='w-9 h-9 rounded-lg bg-gradient-to-br from-action to-brand-600 flex items-center justify-center flex-shrink-0'>
                          <svg width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='rgba(255,255,255,0.9)' strokeWidth='1.8' strokeLinecap='round' strokeLinejoin='round'>
                            <path d='M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z' />
                          </svg>
                        </div>
                        <div className='flex-1 min-w-0'>
                          <div className='text-[13px] font-semibold text-neutral-800'>{roleName}</div>
                          {r.description && <div className='text-[11px] text-neutral-400 truncate'>{r.description}</div>}
                        </div>
                        {r.permissions_count != null && (
                          <span className='text-[11px] text-neutral-400'>{r.permissions_count} permissions</span>
                        )}
                      </div>
                    )
                  })}
                </div>
                )}
          </div>
        </div>

        <div className='bg-white border border-neutral-200 rounded-xl p-6 shadow-sm'>
          <span className='font-display text-[14px] font-semibold text-neutral-900 block mb-4'>Activity History</span>
          <ActivityTimeline modelType='user' modelId={id} maxItems={10} />
        </div>
      </div>

      <Modal
        open={showResetModal}
        onClose={() => setShowResetModal(false)}
        onConfirm={handleResetPassword}
        isLoading={isResetting}
        variant='delete'
        title='Reset Password?'
        message={`Are you sure you want to reset the password for ${user?.name || 'this user'}? A new password will be generated and sent to their email address.`}
        consequences={['The user will be logged out of all active sessions', 'A new temporary password will be emailed to the user']}
      />

      <Toast toast={toast} onDismiss={dismissToast} />
    </AppLayout>
  )
}

'use client'

import { useState, useRef, useCallback, useEffect } from 'react'
import { useForm } from 'react-hook-form'
import useSWR from 'swr'
import AppLayout from '@/components/layout/AppLayout'
import Button from '@/components/ui/Button'
import GenericModal from '@/components/ui/GenericModal'
import FormField from '@/components/ui/FormField'
import { TextInput, DateInput, Select } from '@/components/ui/Input'
import ImageCropper from '@/components/ui/ImageCropper'
import Toast from '@/components/ui/Toast'
import useToast from '@/hooks/useToast'
import api from '@/lib/api'
import { ENDPOINTS } from '@/lib/endpoints'
import PageSkeleton from '@/components/ui/PageSkeleton'
import useAuthStore from '@/stores/authStore'

const GENDER_OPTIONS = [
  { value: '', label: 'Select gender' },
  { value: 'male', label: 'Male' },
  { value: 'female', label: 'Female' },
  { value: 'prefer not to say', label: 'Prefer not to say' },
]

const ACCOUNT_STAT_CONFIG = [
  {
    key: 'actions_performed',
    icon: <svg width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='1.8' strokeLinecap='round' strokeLinejoin='round'><polyline points='22 12 18 12 15 21 9 3 6 12 2 12'/></svg>,
    iconClass: 'bg-brand-50 text-brand-600',
    label: 'Actions Performed',
  },
  {
    key: 'merchants_approved',
    icon: <svg width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='1.8' strokeLinecap='round' strokeLinejoin='round'><path d='M22 11.08V12a10 10 0 1 1-5.93-9.14'/><polyline points='22 4 12 14.01 9 11.01'/></svg>,
    iconClass: 'bg-[#DCFCE7] text-[#16A34A]',
    label: 'Merchants Approved',
  },
  {
    key: 'ads_reviewed',
    icon: <svg width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='1.8' strokeLinecap='round' strokeLinejoin='round'><polygon points='12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2'/></svg>,
    iconClass: 'bg-[#DBEAFE] text-[#3B82F6]',
    label: 'Ads Reviewed',
  },
  {
    key: 'coupons_managed',
    icon: <svg width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='1.8' strokeLinecap='round' strokeLinejoin='round'><rect x='2' y='7' width='20' height='14' rx='2'/><path d='M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16'/></svg>,
    iconClass: 'bg-purple-100 text-purple-600',
    label: 'Coupons Managed',
  },
]

function ChangePasswordModal ({ open, onClose, showToast }) {
  const { register, handleSubmit, reset, formState: { errors } } = useForm()
  const [isSaving, setIsSaving] = useState(false)

  useEffect(() => {
    if (open) reset()
  }, [open, reset])

  async function onSubmit (data) {
    if (isSaving) return
    setIsSaving(true)
    try {
      await api.post(ENDPOINTS.auth.password, {
        current_password: data.current_password,
        password: data.password,
        password_confirmation: data.password_confirmation,
      })
      showToast({ title: 'Password changed successfully', variant: 'success' })
      onClose()
    } catch (err) {
      const msg = err?.response?.data?.message || err?.response?.data?.errors?.current_password?.[0] || 'Failed to change password'
      showToast({ title: msg, variant: 'error' })
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <GenericModal
      open={open}
      onClose={onClose}
      title='Change Password'
      description='Enter your current password and choose a new one'
      footer={
        <>
          <Button variant='outline' onClick={onClose}>Cancel</Button>
          <Button type='submit' form='change-password-form' loading={isSaving}>
            {isSaving ? 'Changing...' : 'Change Password'}
          </Button>
        </>
      }
    >
      <form id='change-password-form' onSubmit={handleSubmit(onSubmit)} className='space-y-4 mt-2'>
        <FormField label='Current Password' error={errors.current_password?.message} required>
          <TextInput
            type='password'
            placeholder='Enter current password'
            autoComplete='current-password'
            {...register('current_password', { required: 'Current password is required' })}
          />
        </FormField>
        <FormField label='New Password' error={errors.password?.message} required>
          <TextInput
            type='password'
            placeholder='Enter new password'
            autoComplete='new-password'
            {...register('password', {
              required: 'New password is required',
              minLength: { value: 8, message: 'Password must be at least 8 characters' }
            })}
          />
        </FormField>
        <FormField label='Confirm New Password' error={errors.password_confirmation?.message} required>
          <TextInput
            type='password'
            placeholder='Confirm new password'
            autoComplete='new-password'
            {...register('password_confirmation', {
              required: 'Please confirm your password',
              validate: (val, formValues) => val === formValues.password || 'Passwords do not match'
            })}
          />
        </FormField>
      </form>
    </GenericModal>
  )
}

function EditProfileModal ({ open, onClose, profile, onSaved, showToast }) {
  const { register, handleSubmit, reset, formState: { errors } } = useForm({
    values: {
      first_name: profile?.first_name ?? '',
      last_name: profile?.last_name ?? '',
      phone_number: profile?.phone_number ?? profile?.phone ?? '',
      date_of_birth: profile?.date_of_birth ?? '',
      gender: profile?.gender ?? '',
      nationality: profile?.nationality ?? '',
    }
  })

  useEffect(() => {
    if (open) {
      reset({
        first_name: profile?.first_name ?? '',
        last_name: profile?.last_name ?? '',
        phone_number: profile?.phone_number ?? profile?.phone ?? '',
        date_of_birth: profile?.date_of_birth ?? '',
        gender: profile?.gender ?? '',
        nationality: profile?.nationality ?? '',
      })
    }
  }, [open, profile, reset])
  const [isSaving, setIsSaving] = useState(false)

  async function onSubmit (data) {
    if (isSaving) return
    setIsSaving(true)
    try {
      await api.put('/profile', data, { baseURL: '/api/proxy-v2' })
      showToast({ title: 'Profile updated successfully', variant: 'success' })
      onSaved?.()
      onClose()
    } catch (err) {
      showToast({ title: err?.response?.data?.message || 'Failed to update profile', variant: 'error' })
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <GenericModal
      open={open}
      onClose={onClose}
      title='Edit Profile'
      description='Update your personal information'
      size='lg'
      footer={
        <>
          <Button variant='outline' onClick={onClose}>Cancel</Button>
          <Button type='submit' form='edit-profile-form' loading={isSaving}>
            {isSaving ? 'Saving...' : 'Save Changes'}
          </Button>
        </>
      }
    >
      <form id='edit-profile-form' onSubmit={handleSubmit(onSubmit)} className='space-y-4 mt-2'>
        <div className='grid grid-cols-2 gap-4'>
          <FormField label='First Name' error={errors.first_name?.message} required>
            <TextInput
              placeholder='First name'
              autoComplete='given-name'
              {...register('first_name', { required: 'First name is required', maxLength: { value: 100, message: 'Max 100 characters' } })}
            />
          </FormField>
          <FormField label='Last Name' error={errors.last_name?.message} required>
            <TextInput
              placeholder='Last name'
              autoComplete='family-name'
              {...register('last_name', { required: 'Last name is required', maxLength: { value: 100, message: 'Max 100 characters' } })}
            />
          </FormField>
        </div>
        <div className='grid grid-cols-2 gap-4'>
          <FormField label='Phone Number' error={errors.phone_number?.message}>
            <TextInput
              placeholder='e.g., +63 912 345 6789'
              autoComplete='tel'
              {...register('phone_number', { maxLength: { value: 20, message: 'Max 20 characters' } })}
            />
          </FormField>
          <FormField label='Date of Birth' error={errors.date_of_birth?.message}>
            <DateInput
              autoComplete='bday'
              {...register('date_of_birth', {
                validate: (val) => {
                  if (!val) return true
                  return new Date(val) < new Date() || 'Date of birth must be in the past'
                }
              })}
            />
          </FormField>
        </div>
        <div className='grid grid-cols-2 gap-4'>
          <FormField label='Gender' error={errors.gender?.message}>
            <Select
              options={GENDER_OPTIONS}
              autoComplete='sex'
              {...register('gender')}
            />
          </FormField>
          <FormField label='Nationality' error={errors.nationality?.message}>
            <TextInput
              placeholder='e.g., Filipino'
              autoComplete='country-name'
              {...register('nationality', { maxLength: { value: 50, message: 'Max 50 characters' } })}
            />
          </FormField>
        </div>
      </form>
    </GenericModal>
  )
}

export default function ProfilePage () {
  const { data: profileData, isLoading, mutate } = useSWR(ENDPOINTS.auth.profile)
  const { toast, showToast, dismissToast } = useToast()
  const fetchUser = useAuthStore((s) => s.fetchUser)
  const authUser = useAuthStore((s) => s.user)
  const storeAvatarUrl = useAuthStore((s) => s.avatarUrl)
  const userId = authUser?.id ?? authUser?.data?.id
  const { data: statsData } = useSWR(
    userId ? `${ENDPOINTS.activityLogs.list}?filter[causer_id]=${userId}&per_page=1` : null
  )
  const { data: dashData } = useSWR(ENDPOINTS.dashboard.statistics)
  const [editOpen, setEditOpen] = useState(false)
  const [passwordOpen, setPasswordOpen] = useState(false)
  const [cropSrc, setCropSrc] = useState(null)
  const [isUploading, setIsUploading] = useState(false)
  const fileInputRef = useRef(null)

  if (isLoading) {
    return (
      <AppLayout breadcrumbs={['Account', 'Profile']}>
        <PageSkeleton />
      </AppLayout>
    )
  }

  const profile = profileData?.data ?? profileData ?? {}
  const userEmail = authUser?.email ?? authUser?.data?.email
  const userRole = authUser?.roles?.[0]?.label ?? authUser?.data?.roles?.[0]?.label
  const userCreatedAt = authUser?.created_at ?? authUser?.data?.created_at
  const activityMeta = statsData?.meta ?? statsData?.jsonapi?.meta ?? {}
  const dashStats = dashData?.statistics ?? dashData?.data?.statistics ?? dashData?.data ?? {}
  const merchantStats = dashStats?.merchant_statistics ?? {}
  const adsStats = dashStats?.ads_statistics ?? {}
  const accountStats = {
    actions_performed: activityMeta.total ?? activityMeta.page?.total ?? null,
    merchants_approved: merchantStats.total_approved_merchants ?? null,
    ads_reviewed: (adsStats.total_active_ads != null || adsStats.total_for_approval_ads != null)
      ? (adsStats.total_active_ads ?? 0) + (adsStats.total_expired_ads ?? 0) + (adsStats.total_for_approval_ads ?? 0)
      : null,
    coupons_managed: dashStats?.coupon_statistics
      ? (dashStats.coupon_statistics.total_active_coupons ?? 0) + (dashStats.coupon_statistics.total_scheduled_coupons ?? 0) + (dashStats.coupon_statistics.total_expired_coupons ?? 0)
      : null,
  }
  const activity = profile.recent_activity ?? []
  const security = profile.security ?? {}
  const avatarUrl = storeAvatarUrl ?? profile.avatar_url ?? profile.avatar ?? null
  const initials = [profile.first_name, profile.last_name].filter(Boolean).map(n => n[0]).join('').toUpperCase() || '?'

  function handlePhotoSelect (e) {
    const file = e.target.files?.[0]
    if (!file) return
    const validTypes = ['image/jpeg', 'image/png']
    if (!validTypes.includes(file.type)) {
      showToast({ title: 'Please select a JPEG or PNG image', variant: 'error' })
      return
    }
    if (file.size > 5 * 1024 * 1024) {
      showToast({ title: 'Image must be under 5MB', variant: 'error' })
      return
    }
    const reader = new FileReader()
    reader.onload = () => setCropSrc(reader.result)
    reader.readAsDataURL(file)
    e.target.value = ''
  }

  const handleCropDone = useCallback(async (croppedFile) => {
    setCropSrc(null)
    setIsUploading(true)
    try {
      const formData = new FormData()
      formData.append('avatar', croppedFile)
      const response = await api.post(ENDPOINTS.auth.avatar, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      })
      const body = response.data
      const uploadedUrl = body?.data?.avatar ?? body?.avatar ?? response.data?.avatar ?? null
      if (uploadedUrl) {
        useAuthStore.setState({ avatarUrl: uploadedUrl })
      }
      showToast({ title: 'Profile photo updated', variant: 'success' })
      mutate()
    } catch (err) {
      showToast({ title: err?.response?.data?.message || 'Failed to upload photo', variant: 'error' })
    } finally {
      setIsUploading(false)
    }
  }, [mutate, showToast])

  return (
    <AppLayout breadcrumbs={['Account', 'Profile']}>
      <Toast toast={toast} onDismiss={dismissToast} />
      <div className='pb-4'>
        <h1 className='font-display text-[28px] font-semibold text-neutral-900 tracking-tight mb-6'>My Profile</h1>

        <div className='grid grid-cols-[7fr_3fr] gap-6 max-[1200px]:grid-cols-1'>
          <div className='flex flex-col gap-6'>
            <div className='bg-white border border-neutral-200 rounded-xl p-6 shadow-md'>
              <div className='flex items-center justify-between mb-5'>
                <span className='font-display text-[15px] font-semibold text-neutral-900'>Profile Information</span>
                <button
                  onClick={() => setEditOpen(true)}
                  className='inline-flex items-center gap-1.5 h-8 px-3.5 bg-transparent border border-neutral-200 rounded-lg font-body text-[12px] font-semibold text-neutral-600 cursor-pointer hover:bg-neutral-50 hover:border-neutral-300'
                >
                  <svg width='13' height='13' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2'><path d='M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7'/><path d='M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4z'/></svg>
                  Edit Profile
                </button>
              </div>

              <div className='flex items-center gap-4 pb-5 border-b border-neutral-100 mb-5'>
                <button
                  type='button'
                  onClick={() => fileInputRef.current?.click()}
                  disabled={isUploading}
                  className='relative group cursor-pointer bg-transparent border-0 p-0 disabled:cursor-not-allowed'
                  aria-label='Change profile photo'
                >
                  {avatarUrl ? (
                    <img src={avatarUrl} alt='Profile' className='w-20 h-20 rounded-full object-cover flex-shrink-0' />
                  ) : (
                    <div className='w-20 h-20 rounded-full bg-gradient-to-br from-[#3FB896] to-[#4FA968] flex items-center justify-center font-display text-[24px] font-bold text-white flex-shrink-0'>
                      {initials}
                    </div>
                  )}
                  {isUploading ? (
                    <div className='absolute inset-0 rounded-full bg-black/40 flex items-center justify-center'>
                      <svg className='animate-spin w-6 h-6 text-white' viewBox='0 0 24 24' fill='none'>
                        <circle cx='12' cy='12' r='10' stroke='currentColor' strokeWidth='3' className='opacity-25' />
                        <path d='M4 12a8 8 0 018-8' stroke='currentColor' strokeWidth='3' strokeLinecap='round' className='opacity-75' />
                      </svg>
                    </div>
                  ) : (
                    <div className='absolute inset-0 rounded-full bg-black/0 group-hover:bg-black/30 flex items-center justify-center transition-colors duration-150'>
                      <svg className='w-5 h-5 text-white opacity-0 group-hover:opacity-100 transition-opacity duration-150' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2' strokeLinecap='round' strokeLinejoin='round'>
                        <path d='M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z' />
                        <circle cx='12' cy='13' r='4' />
                      </svg>
                    </div>
                  )}
                </button>
                <div>
                  <h2 className='font-display text-[18px] font-semibold text-neutral-900 mb-1'>
                    {[profile.first_name, profile.last_name].filter(Boolean).join(' ') || '—'}
                  </h2>
                  <span className='inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-semibold bg-[#DCFCE7] text-[#166534] mb-1'>
                    {userRole ?? profile.position ?? '—'}
                  </span>
                  <div className='text-[13px] text-neutral-500'>{userEmail ?? '—'}</div>
                </div>
                <div className='ml-auto'>
                  <input
                    ref={fileInputRef}
                    type='file'
                    accept='image/jpeg,image/png'
                    className='hidden'
                    onChange={handlePhotoSelect}
                  />
                  <button
                    onClick={() => fileInputRef.current?.click()}
                    disabled={isUploading}
                    className='px-3 py-1.5 text-[12px] font-semibold text-neutral-600 border border-neutral-200 rounded-lg hover:bg-neutral-50 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed'
                  >
                    {isUploading ? 'Uploading...' : 'Change Photo'}
                  </button>
                </div>
              </div>

              <div className='grid grid-cols-2 gap-5'>
                {[
                  { label: 'First Name', value: profile.first_name },
                  { label: 'Last Name', value: profile.last_name },
                  { label: 'Email Address', value: userEmail },
                  { label: 'Phone Number', value: profile.phone_number ?? profile.phone },
                  { label: 'Role', value: userRole },
                  { label: 'Position', value: profile.position },
                  { label: 'Nationality', value: profile.nationality },
                  { label: 'Member Since', value: userCreatedAt ? new Date(userCreatedAt).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }) : null },
                ].map((item) => (
                  <div key={item.label}>
                    <div className='text-[11px] font-semibold uppercase tracking-[0.5px] text-neutral-500 mb-1'>{item.label}</div>
                    <div className={`text-[14px] font-medium text-neutral-800 ${item.mono ? 'font-mono text-[13px]' : ''}`}>{item.value ?? '—'}</div>
                  </div>
                ))}
              </div>
            </div>

            <div className='bg-white border border-neutral-200 rounded-xl p-6 shadow-md'>
              <div className='flex items-center justify-between mb-5'>
                <span className='font-display text-[15px] font-semibold text-neutral-900'>Recent Activity</span>
                <a href={`/activity-logs?q=${encodeURIComponent([profile.first_name, profile.last_name].filter(Boolean).join(' '))}`} className='text-[12px] font-semibold text-brand-600 hover:text-brand-700 no-underline'>View All</a>
              </div>
              {activity.length === 0 ? (
                <div className='text-[13px] text-neutral-400 text-center py-4'>No recent activity</div>
              ) : (
                <div className='flex flex-col gap-0'>
                  {activity.map((item, i) => (
                    <div key={i} className='flex items-start gap-3 py-3 border-b border-neutral-100 last:border-0'>
                      <div className={`w-2 h-2 rounded-full mt-1.5 flex-shrink-0 ${
                        item.type === 'success' ? 'bg-[#16A34A]' :
                        item.type === 'error' ? 'bg-[#EF4444]' :
                        item.type === 'warning' ? 'bg-[#F59E0B]' :
                        item.type === 'info' ? 'bg-[#3B82F6]' :
                        'bg-neutral-300'
                      }`} />
                      <div className='flex-1'>
                        <div className='text-[13px] text-neutral-800'>{item.action ?? item.description}</div>
                        <div className='text-[11px] text-neutral-400 mt-0.5'>{item.time ?? item.created_at}</div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className='flex flex-col gap-6'>
            <div className='bg-white border border-neutral-200 rounded-xl p-6 shadow-md'>
              <div className='flex items-center justify-between mb-4'>
                <span className='font-display text-[15px] font-semibold text-neutral-900'>Security</span>
              </div>

              <div className='py-3.5'>
                <div className='flex items-center justify-between'>
                  <div>
                    <div className='text-[13px] font-semibold text-neutral-800'>Password</div>
                    <div className='text-[13px] text-neutral-500'>{security.password_last_changed ?? '—'}</div>
                  </div>
                  <button onClick={() => setPasswordOpen(true)} className='h-7 px-3 text-[11px] font-semibold text-neutral-600 border border-neutral-200 rounded-md bg-transparent hover:bg-neutral-50 cursor-pointer'>Change</button>
                </div>
              </div>

              {security.last_login && (
                <div className='text-[12px] text-neutral-400 mt-3 pt-3 border-t border-neutral-100'>
                  Last login: {security.last_login}
                </div>
              )}
            </div>

            <div className='bg-white border border-neutral-200 rounded-xl p-6 shadow-md'>
              <div className='font-display text-[15px] font-semibold text-neutral-900 mb-4'>Account Stats</div>
              <div className='flex flex-col gap-0'>
                {ACCOUNT_STAT_CONFIG.map((config) => (
                  <div key={config.label} className='flex items-center gap-3 py-3 border-b border-neutral-100 last:border-0'>
                    <div className={`w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0 ${config.iconClass}`}>
                      {config.icon}
                    </div>
                    <div className='flex-1'>
                      <div className='text-[12px] text-neutral-500'>{config.label}</div>
                      <div className='text-[14px] font-semibold text-neutral-900'>{accountStats[config.key] ?? '—'}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      <EditProfileModal
        open={editOpen}
        onClose={() => setEditOpen(false)}
        profile={profile}
        onSaved={() => { mutate(); fetchUser() }}
        showToast={showToast}
      />

      <ChangePasswordModal
        open={passwordOpen}
        onClose={() => setPasswordOpen(false)}
        showToast={showToast}
      />

      {cropSrc && (
        <ImageCropper
          src={cropSrc}
          fileName='avatar.jpg'
          aspect={1}
          outputWidth={400}
          outputHeight={400}
          onCropDone={handleCropDone}
          onCancel={() => setCropSrc(null)}
        />
      )}
    </AppLayout>
  )
}

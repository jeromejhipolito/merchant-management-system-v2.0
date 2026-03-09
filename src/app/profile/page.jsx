'use client'

import { useRouter } from 'next/navigation'
import useSWR from 'swr'
import AppLayout from '@/components/layout/AppLayout'
import Button from '@/components/ui/Button'
import { ENDPOINTS } from '@/lib/endpoints'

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
    key: 'reports_generated',
    icon: <svg width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='1.8' strokeLinecap='round' strokeLinejoin='round'><rect x='2' y='7' width='20' height='14' rx='2'/><path d='M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16'/></svg>,
    iconClass: 'bg-purple-100 text-purple-600',
    label: 'Reports Generated',
  },
]

export default function ProfilePage () {
  const router = useRouter()
  const { data: profileData } = useSWR(ENDPOINTS.auth.profile)

  const profile = profileData?.data ?? profileData ?? {}
  const stats = profile.account_stats ?? {}
  const activity = profile.recent_activity ?? []
  const security = profile.security ?? {}
  const initials = [profile.first_name, profile.last_name].filter(Boolean).map(n => n[0]).join('').toUpperCase() || '?'

  return (
    <AppLayout breadcrumbs={['Settings', 'Profile']}>
      <div className='pb-4'>
        <h1 className='font-display text-[28px] font-semibold text-neutral-900 tracking-tight mb-6'>My Profile</h1>

        <div className='grid grid-cols-[7fr_3fr] gap-6 max-[1200px]:grid-cols-1'>
          {/* LEFT */}
          <div className='flex flex-col gap-6'>
            {/* Profile Info Card */}
            <div className='bg-white border border-neutral-200 rounded-xl p-6 shadow-md'>
              <div className='flex items-center justify-between mb-5'>
                <span className='font-display text-[15px] font-semibold text-neutral-900'>Profile Information</span>
                <button className='inline-flex items-center gap-1.5 h-8 px-3.5 bg-transparent border border-neutral-200 rounded-lg font-body text-[12px] font-semibold text-neutral-600 cursor-pointer hover:bg-neutral-50 hover:border-neutral-300'>
                  <svg width='13' height='13' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2'><path d='M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7'/><path d='M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4z'/></svg>
                  Edit Profile
                </button>
              </div>

              {/* Avatar row */}
              <div className='flex items-center gap-4 pb-5 border-b border-neutral-100 mb-5'>
                <div className='w-20 h-20 rounded-full bg-gradient-to-br from-[#3FB896] to-[#4FA968] flex items-center justify-center font-display text-[24px] font-bold text-white flex-shrink-0'>
                  {initials}
                </div>
                <div>
                  <h3 className='font-display text-[18px] font-semibold text-neutral-900 mb-1'>
                    {[profile.first_name, profile.last_name].filter(Boolean).join(' ') || '—'}
                  </h3>
                  <span className='inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-semibold bg-[#DCFCE7] text-[#166534] mb-1'>
                    {profile.role ?? '—'}
                  </span>
                  <div className='text-[13px] text-neutral-500'>{profile.email ?? '—'}</div>
                </div>
                <div className='ml-auto'>
                  <button className='px-3 py-1.5 text-[12px] font-semibold text-neutral-600 border border-neutral-200 rounded-lg hover:bg-neutral-50'>Change Photo</button>
                </div>
              </div>

              {/* Info grid */}
              <div className='grid grid-cols-2 gap-5'>
                {[
                  { label: 'First Name', value: profile.first_name },
                  { label: 'Last Name', value: profile.last_name },
                  { label: 'Email Address', value: profile.email },
                  { label: 'Phone Number', value: profile.phone },
                  { label: 'Role', value: profile.role },
                  { label: 'Department', value: profile.department },
                  { label: 'Employee ID', value: profile.employee_id, mono: true },
                  { label: 'Member Since', value: profile.member_since ?? profile.created_at },
                ].map((item) => (
                  <div key={item.label}>
                    <div className='text-[11px] font-semibold uppercase tracking-[0.5px] text-neutral-400 mb-1'>{item.label}</div>
                    <div className={`text-[14px] font-medium text-neutral-800 ${item.mono ? 'font-mono text-[13px]' : ''}`}>{item.value ?? '—'}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Activity Log */}
            <div className='bg-white border border-neutral-200 rounded-xl p-6 shadow-md'>
              <div className='flex items-center justify-between mb-5'>
                <span className='font-display text-[15px] font-semibold text-neutral-900'>Recent Activity</span>
                <a href='#' className='text-[12px] font-semibold text-brand-600 hover:text-brand-700 no-underline'>View All</a>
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

          {/* RIGHT */}
          <div className='flex flex-col gap-6'>
            {/* Security Settings */}
            <div className='bg-white border border-neutral-200 rounded-xl p-6 shadow-md'>
              <div className='flex items-center justify-between mb-4'>
                <span className='font-display text-[15px] font-semibold text-neutral-900'>Security</span>
              </div>

              <div className='py-3.5 border-b border-neutral-100'>
                <div className='flex items-center justify-between'>
                  <div>
                    <div className='text-[13px] font-semibold text-neutral-800'>Password</div>
                    <div className='text-[13px] text-neutral-500'>{security.password_last_changed ?? '—'}</div>
                  </div>
                  <button className='h-7 px-3 text-[11px] font-semibold text-neutral-600 border border-neutral-200 rounded-md bg-transparent hover:bg-neutral-50'>Change</button>
                </div>
              </div>

              <div className='py-3.5 border-b border-neutral-100'>
                <div className='flex items-center justify-between'>
                  <div>
                    <div className='text-[13px] font-semibold text-neutral-800'>Two-Factor Authentication</div>
                    <div className='text-[13px] text-neutral-500'>{security.two_factor_description ?? '—'}</div>
                  </div>
                  <div className='flex items-center gap-2'>
                    <div className='relative w-9 h-5 cursor-pointer'>
                      <div className={`w-9 h-5 rounded-full ${security.two_factor_enabled ? 'bg-[#4FA968]' : 'bg-neutral-300'}`} />
                      <div className={`absolute top-0.5 w-4 h-4 bg-white rounded-full shadow-sm ${security.two_factor_enabled ? 'right-0.5' : 'left-0.5'}`} />
                    </div>
                    <span className={`text-[12px] font-semibold ${security.two_factor_enabled ? 'text-[#4FA968]' : 'text-neutral-400'}`}>
                      {security.two_factor_enabled ? 'On' : 'Off'}
                    </span>
                  </div>
                </div>
              </div>

              <div className='py-3.5 border-b border-neutral-100'>
                <div className='flex items-center justify-between'>
                  <div>
                    <div className='text-[13px] font-semibold text-neutral-800'>Email Notifications</div>
                    <div className='text-[13px] text-neutral-500'>{security.email_notifications_description ?? '—'}</div>
                  </div>
                  <div className='flex items-center gap-2'>
                    <div className='relative w-9 h-5 cursor-pointer'>
                      <div className={`w-9 h-5 rounded-full ${security.email_notifications_enabled !== false ? 'bg-[#4FA968]' : 'bg-neutral-300'}`} />
                      <div className={`absolute top-0.5 w-4 h-4 bg-white rounded-full shadow-sm ${security.email_notifications_enabled !== false ? 'right-0.5' : 'left-0.5'}`} />
                    </div>
                    <span className={`text-[12px] font-semibold ${security.email_notifications_enabled !== false ? 'text-[#4FA968]' : 'text-neutral-400'}`}>
                      {security.email_notifications_enabled !== false ? 'On' : 'Off'}
                    </span>
                  </div>
                </div>
              </div>

              <div className='py-3.5'>
                <div className='flex items-center justify-between'>
                  <div>
                    <div className='text-[13px] font-semibold text-neutral-800'>Active Sessions</div>
                    <div className='text-[13px] text-neutral-500'>{security.active_sessions_count != null ? `${security.active_sessions_count} device${security.active_sessions_count !== 1 ? 's' : ''}` : '—'}</div>
                  </div>
                  <button className='h-7 px-3 text-[11px] font-semibold text-neutral-600 border border-neutral-200 rounded-md bg-transparent hover:bg-neutral-50'>Manage</button>
                </div>
              </div>

              {security.last_login && (
                <div className='text-[12px] text-neutral-400 mt-3 pt-3 border-t border-neutral-100'>
                  Last login: {security.last_login}
                </div>
              )}
            </div>

            {/* Account Stats */}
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
                      <div className='text-[14px] font-semibold text-neutral-900'>{stats[config.key] ?? '—'}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  )
}

'use client'

import { useParams, useRouter } from 'next/navigation'
import AppLayout from '@/components/layout/AppLayout'
import PageHeader from '@/components/ui/PageHeader'
import PageSkeleton from '@/components/ui/PageSkeleton'
import Button from '@/components/ui/Button'
import StatusBadge from '@/components/ui/StatusBadge'
import TimelineComponent from '@/components/ui/TimelineComponent'
import Avatar from '@/components/ui/Avatar'
import usePermissionGuard from '@/hooks/usePermissionGuard'
import useSubscriberDetail from '@/hooks/useSubscriberDetail'

export default function SubscriberDetailPage () {
  const { id } = useParams()
  const router = useRouter()
  const hasAccess = usePermissionGuard('customers.view')
  const { subscriber: apiSubscriber, subscriptions, activity, preferences, isLoading, isProcessing, error, suspend, sendReminder } = useSubscriberDetail(id)

  const breadcrumbs = ['Content', 'B-Ticket Subscribers', apiSubscriber?.name || 'Detail']

  if (!hasAccess) return null
  if (isLoading) return <AppLayout breadcrumbs={breadcrumbs}><PageSkeleton /></AppLayout>
  if (!apiSubscriber) return (
    <AppLayout breadcrumbs={breadcrumbs}>
      <div className='p-6 text-center'>
        <div className='text-[13px] text-neutral-400 mb-4'>Subscriber not found.</div>
        <button
          onClick={() => router.push('/subscribers')}
          className='text-[13px] text-brand-600 hover:text-brand-700 font-semibold cursor-pointer'
        >
          Back to Subscribers
        </button>
      </div>
    </AppLayout>
  )

  const subscriber = apiSubscriber

  async function handleSuspend () {
    const ok = await suspend('Admin action')
    if (ok) router.refresh()
  }

  async function handleRemind () {
    await sendReminder()
  }

  return (
    <AppLayout breadcrumbs={breadcrumbs}>
      <button
        onClick={() => router.push('/subscribers')}
        className='inline-flex items-center gap-1.5 text-[13px] text-neutral-500 hover:text-neutral-700 font-medium mb-4 cursor-pointer'
      >
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <polyline points="15 18 9 12 15 6" />
        </svg>
        Back to Subscribers
      </button>
      <PageHeader
        title='Subscriber Detail'
        subtitle='View subscriber profile and activity'
      >
        <Button
          variant='outline'
          onClick={handleRemind}
          disabled={isProcessing}
        >
          Send Reminder
        </Button>
        <Button
          variant='outline'
          onClick={handleSuspend}
          disabled={isProcessing}
        >
          Suspend
        </Button>
      </PageHeader>

      <div className='grid grid-cols-3 gap-5 max-lg:grid-cols-1'>
        <div className='space-y-4'>
          <div className='bg-white rounded-xl border border-neutral-200 p-5'>
            <div className='flex flex-col items-center text-center gap-3'>
              <Avatar name={subscriber.name} size='xl' />
              <div>
                <div className='text-[16px] font-bold text-neutral-900'>{subscriber.name}</div>
                <div className='text-[13px] text-neutral-500'>{subscriber.email}</div>
                <div className='mt-2'>
                  <StatusBadge status={subscriber.status} />
                </div>
              </div>
            </div>

            <div className='mt-5 pt-4 border-t border-neutral-100 space-y-3'>
              <div className='flex justify-between text-[13px]'>
                <span className='text-neutral-500'>Phone</span>
                <span className='font-semibold text-neutral-800'>{subscriber.phone || '—'}</span>
              </div>
              <div className='flex justify-between text-[13px]'>
                <span className='text-neutral-500'>Member since</span>
                <span className='font-semibold text-neutral-800'>{subscriber.joined || '—'}</span>
              </div>
              <div className='flex justify-between text-[13px]'>
                <span className='text-neutral-500'>Plan</span>
                <span className='font-semibold text-brand-600'>{subscriber.subscription_plan || 'Free'}</span>
              </div>
            </div>
          </div>

          <div className='bg-white rounded-xl border border-neutral-200 p-5'>
            <div className='text-[13px] font-semibold text-neutral-500 uppercase tracking-wide mb-3'>Stats</div>
            <div className='grid grid-cols-2 gap-3'>
              <div className='text-center bg-neutral-50 rounded-lg p-3'>
                <div className='text-[18px] font-bold text-brand-600'>{subscriber.total_purchases || 0}</div>
                <div className='text-[10px] font-semibold text-neutral-400 uppercase'>Purchases</div>
              </div>
              <div className='text-center bg-neutral-50 rounded-lg p-3'>
                <div className='text-[18px] font-bold text-success'>₱{(subscriber.total_spent || 0).toLocaleString()}</div>
                <div className='text-[10px] font-semibold text-neutral-400 uppercase'>Total Spent</div>
              </div>
            </div>
          </div>

          <div className='bg-white rounded-xl border border-neutral-200 p-5'>
            <div className='text-[13px] font-semibold text-neutral-500 uppercase tracking-wide mb-3'>Preferences</div>
            <div className='space-y-2'>
              <div>
                <div className='text-[11px] text-neutral-400 mb-1'>Categories</div>
                <div className='flex flex-wrap gap-1.5'>
                  {(preferences?.categories ?? []).map(c => (
                    <span key={c} className='text-[11px] font-semibold px-2 py-0.5 bg-brand-50 text-brand-600 rounded-full'>{c}</span>
                  ))}
                </div>
              </div>
              <div>
                <div className='text-[11px] text-neutral-400 mb-1'>Notifications</div>
                <div className='flex flex-wrap gap-1.5'>
                  {(preferences?.notifications ?? ['Email', 'Push']).map(n => (
                    <span key={n} className='text-[11px] font-semibold px-2 py-0.5 bg-neutral-100 text-neutral-600 rounded-full'>{n}</span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className='col-span-2 space-y-5'>
          <div className='bg-white rounded-xl border border-neutral-200 p-5'>
            <div className='text-[14px] font-bold text-neutral-900 mb-4'>Activity Timeline</div>
            <TimelineComponent items={activity} />
          </div>

          {subscriptions.length > 0 && (
            <div className='bg-white rounded-xl border border-neutral-200 p-5'>
              <div className='text-[14px] font-bold text-neutral-900 mb-4'>Subscriptions</div>
              <div className='space-y-3'>
                {subscriptions.map((sub, i) => (
                  <div key={i} className='flex items-center justify-between p-3 bg-neutral-50 rounded-lg'>
                    <div>
                      <div className='text-[13px] font-semibold text-neutral-800'>{sub.plan_name}</div>
                      <div className='text-[11px] text-neutral-400'>{sub.started_at} → {sub.ends_at}</div>
                    </div>
                    <StatusBadge status={sub.status} />
                  </div>
                ))}
              </div>
            </div>
          )}

          {error && (
            <div className='bg-error-light border border-error/20 rounded-xl px-4 py-3 text-[13px] text-error'>
              {error}
            </div>
          )}
        </div>
      </div>
    </AppLayout>
  )
}

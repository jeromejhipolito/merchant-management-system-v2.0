'use client'

import { useState, useMemo } from 'react'
import { useParams, useRouter } from 'next/navigation'
import AppLayout from '@/components/layout/AppLayout'
import StatusBadge from '@/components/ui/StatusBadge'
import PageSkeleton from '@/components/ui/PageSkeleton'
import Button from '@/components/ui/Button'
import Toast from '@/components/ui/Toast'
import useDetail from '@/hooks/useDetail'
import useList from '@/hooks/useList'
import useMutation from '@/hooks/useMutation'
import useToast from '@/hooks/useToast'
import useAuthStore from '@/stores/authStore'
import ActivityTimeline from '@/components/ui/ActivityTimeline'
import api from '@/lib/api'
import { ENDPOINTS } from '@/lib/endpoints'

function formatEnum (val) {
  if (!val) return '—'
  return val.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase())
}

function formatDate (dateStr) {
  if (!dateStr) return '—'
  const d = new Date(dateStr)
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
}

const EVENT_COLORS = {
  created: { bg: 'bg-emerald-100', text: 'text-emerald-700', dot: 'bg-emerald-500' },
  updated: { bg: 'bg-blue-100', text: 'text-blue-700', dot: 'bg-blue-500' },
  deleted: { bg: 'bg-red-100', text: 'text-red-700', dot: 'bg-red-500' },
}

function formatTimestamp (dateStr) {
  if (!dateStr) return '—'
  const d = new Date(dateStr)
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' })
}

function ActivityLogCard ({ adId }) {
  const { data: logs, isLoading } = useList(ENDPOINTS.activityLogs.forModel('ads', adId))

  const entries = useMemo(() => {
    if (!logs?.length) return []
    return logs.map(item => {
      const attrs = item.attributes || item
      return {
        id: item.id,
        event: attrs.event || 'updated',
        description: attrs.description || `${attrs.event || 'updated'} ${attrs.subject_label || 'ad'}`,
        causer_name: attrs.causer_name || 'System',
        created_at: attrs.created_at,
        properties: attrs.properties,
      }
    })
  }, [logs])

  return (
    <div className='bg-white border border-neutral-200 rounded-xl p-6 shadow-sm'>
      <span className='font-display text-[14px] font-semibold text-neutral-900 block mb-4'>Activity Log</span>
      {isLoading ? (
        <div className='space-y-3'>
          {[1, 2, 3].map(i => (
            <div key={i} className='flex gap-3'>
              <div className='w-2 h-2 rounded-full bg-neutral-200 mt-1.5 animate-pulse' />
              <div className='flex-1'>
                <div className='h-3 w-3/4 bg-neutral-200 rounded animate-pulse mb-1.5' />
                <div className='h-2.5 w-1/2 bg-neutral-100 rounded animate-pulse' />
              </div>
            </div>
          ))}
        </div>
      ) : entries.length === 0 ? (
        <div className='text-center py-4 text-[13px] text-neutral-400'>No activity recorded</div>
      ) : (
        <div className='space-y-0'>
          {entries.map((entry, idx) => {
            const colors = EVENT_COLORS[entry.event] || EVENT_COLORS.updated
            return (
              <div key={entry.id} className='flex gap-3 relative'>
                <div className='flex flex-col items-center flex-shrink-0'>
                  <div className={`w-2 h-2 rounded-full mt-1.5 ${colors.dot}`} />
                  {idx < entries.length - 1 && <div className='w-px flex-1 bg-neutral-200 mt-1' />}
                </div>
                <div className='pb-4 flex-1 min-w-0'>
                  <div className='flex items-center gap-2 mb-0.5'>
                    <span className={`text-[10px] font-semibold uppercase px-1.5 py-0.5 rounded ${colors.bg} ${colors.text}`}>{entry.event}</span>
                    <span className='text-[11px] text-neutral-400'>{formatTimestamp(entry.created_at)}</span>
                  </div>
                  <div className='text-[12px] text-neutral-600 leading-relaxed'>{entry.description}</div>
                  <div className='text-[11px] text-neutral-400 mt-0.5'>by {entry.causer_name}</div>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

function FieldGroup ({ label, value, mono, full }) {
  return (
    <div className={full ? 'col-span-2' : ''}>
      <div className='text-[11px] font-semibold uppercase tracking-[0.5px] text-neutral-400 mb-1'>{label}</div>
      <div className={`text-[14px] text-neutral-900 ${mono ? 'font-mono text-[13px] text-brand-600' : ''}`}>{value || '—'}</div>
    </div>
  )
}

export default function AdDetailPage () {
  const { id } = useParams()
  const router = useRouter()
  const { data: rawAd, isLoading, mutate: refreshAd } = useDetail(ENDPOINTS.ads.detail, id)
  const { mutate: deleteAd, isLoading: isDeleting } = useMutation('delete')
  const { mutate: restoreAd, isLoading: isRestoring } = useMutation('patch')
  const { toast, showToast, dismissToast } = useToast()
  const { permissions } = useAuthStore()
  const canEdit = permissions.includes('ads.update')
  const canDelete = permissions.includes('ads.delete')
  const canUpdateStatus = permissions.includes('ads.updateStatus') || permissions.includes('ads.update')
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)
  const [statusLoading, setStatusLoading] = useState(null)

  const handleStatusUpdate = async (status) => {
    setStatusLoading(status)
    try {
      await api.post(ENDPOINTS.ads.updateStatus(id), { status })
      showToast({ title: 'Status updated', description: `Ad status changed to ${status.replace(/_/g, ' ')}` })
      await refreshAd()
    } catch (err) {
      showToast({ title: 'Failed to update status', description: err?.message || 'Please try again.', variant: 'error' })
    } finally {
      setStatusLoading(null)
    }
  }

  const handleDelete = async () => {
    try {
      await deleteAd(ENDPOINTS.ads.destroy(id))
      showToast({ title: 'Ad deleted successfully', variant: 'success' })
      router.push('/ads')
    } catch (err) {
      showToast({ title: 'Failed to delete ad', description: err?.message || 'Please try again.', variant: 'error' })
      setShowDeleteConfirm(false)
    }
  }

  const handleRestore = async () => {
    try {
      await restoreAd(ENDPOINTS.ads.restore(id))
      showToast({ title: 'Ad restored successfully', variant: 'success' })
      router.push('/ads')
    } catch (err) {
      showToast({ title: 'Failed to restore ad', description: err?.message || 'Please try again.', variant: 'error' })
    }
  }

  if (isLoading) return <PageSkeleton />
  if (!rawAd) return <div className='p-6 text-center text-[13px] text-neutral-400'>Ad not found.</div>

  const attrs = rawAd?.data?.attributes ?? rawAd?.attributes ?? rawAd ?? {}
  const rels = rawAd?.data?.relationships ?? rawAd?.relationships ?? {}
  const meta = rawAd?.data?.meta ?? rawAd?.meta ?? {}

  const merchant = rels?.merchant?.data?.attributes ?? rels?.merchant?.attributes ?? rels?.merchant ?? null
  const category = rels?.adsCategory?.data?.attributes ?? rels?.adsCategory?.attributes ?? rels?.adsCategory ?? null
  const bannerUrl = meta?.media?.ads_banners ?? null
  const merchantInitials = merchant?.name ? merchant.name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase() : '—'
  const isInactive = attrs.status === 'inactive'

  return (
    <AppLayout breadcrumbs={['Operations', 'Ads', 'Ad Detail']}>
      {toast && <Toast {...toast} onDismiss={dismissToast} />}
      {showDeleteConfirm && (
        <div className='fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4'>
          <div className='bg-white rounded-xl shadow-xl max-w-[400px] w-full p-6'>
            <div className='flex items-center gap-3 mb-4'>
              <div className='w-10 h-10 rounded-full bg-red-100 flex items-center justify-center flex-shrink-0'>
                <svg width='20' height='20' viewBox='0 0 24 24' fill='none' stroke='#EF4444' strokeWidth='2'><path d='M3 6h18' /><path d='M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2' /></svg>
              </div>
              <div>
                <h3 className='font-display text-[16px] font-semibold text-neutral-900'>Delete Ad</h3>
                <p className='text-[13px] text-neutral-500 mt-0.5'>This ad will be moved to inactive.</p>
              </div>
            </div>
            <p className='text-[13px] text-neutral-600 mb-5'>
              Are you sure you want to delete <strong>{attrs.ads_campaign_name}</strong>? The ad will be moved to inactive and can be restored later.
            </p>
            <div className='flex items-center justify-end gap-2.5'>
              <Button variant='outline' onClick={() => setShowDeleteConfirm(false)}>Cancel</Button>
              <Button variant='danger' onClick={handleDelete} disabled={isDeleting}>
                {isDeleting ? 'Deleting...' : 'Delete'}
              </Button>
            </div>
          </div>
        </div>
      )}
      <div className='pb-4'>
        <a onClick={() => router.push('/ads')} className='inline-flex items-center gap-1.5 text-brand-600 text-[13px] font-semibold no-underline mb-5 transition-opacity hover:opacity-75 cursor-pointer'>
          <svg width='14' height='14' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2.5'><polyline points='15 18 9 12 15 6' /></svg>
          Back to Ads &amp; Promotions
        </a>

        <div className='flex items-start justify-between mb-7 gap-4'>
          <div className='flex flex-col gap-2'>
            <h1 className='font-display text-[26px] font-bold text-neutral-900 leading-tight'>{attrs.ads_campaign_name || 'Untitled Ad'}</h1>
            <div className='flex items-center gap-2.5 flex-wrap'>
              <StatusBadge status={attrs.status} />
              {category?.name && (
                <span className='inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-semibold bg-purple-100 text-purple-700'>{category.name}</span>
              )}
              <span className='text-[12px] text-neutral-500'>ID: {attrs.code || '—'}</span>
              {merchant?.name && (
                <>
                  <span className='text-neutral-300 text-[12px]'>·</span>
                  <span className='text-[12px] text-neutral-500'>{merchant.name}</span>
                </>
              )}
              <span className='text-neutral-300 text-[12px]'>·</span>
              <span className='text-[12px] text-neutral-500'>Created {formatDate(attrs.created_at)}</span>
            </div>
          </div>
          <div className='flex items-center gap-2 flex-shrink-0'>
            {isInactive && canDelete && (
              <Button variant='action' onClick={handleRestore} disabled={isRestoring}>
                <svg width='14' height='14' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2' className='mr-1.5'><polyline points='1 4 1 10 7 10' /><path d='M3.51 15a9 9 0 1 0 2.13-9.36L1 10' /></svg>
                {isRestoring ? 'Restoring...' : 'Restore'}
              </Button>
            )}
            {!isInactive && canUpdateStatus && attrs.status === 'for_review' && (
              <>
                <Button variant='action' onClick={() => handleStatusUpdate('process')} disabled={!!statusLoading}>
                  <svg width='14' height='14' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2' className='mr-1.5'><polyline points='20 6 9 17 4 12' /></svg>
                  {statusLoading === 'process' ? 'Approving...' : 'Approve'}
                </Button>
                <Button variant='outline' className='border-red-200 text-red-600 hover:bg-red-50' onClick={() => handleStatusUpdate('rejected')} disabled={!!statusLoading}>
                  <svg width='14' height='14' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2' className='mr-1.5'><line x1='18' y1='6' x2='6' y2='18' /><line x1='6' y1='6' x2='18' y2='18' /></svg>
                  {statusLoading === 'rejected' ? 'Rejecting...' : 'Reject'}
                </Button>
              </>
            )}
            {!isInactive && canUpdateStatus && attrs.status === 'processing' && (
              <Button variant='action' onClick={() => handleStatusUpdate('scheduled')} disabled={!!statusLoading}>
                <svg width='14' height='14' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2' className='mr-1.5'><polyline points='20 6 9 17 4 12' /></svg>
                {statusLoading === 'scheduled' ? 'Deploying...' : 'Deploy Ad'}
              </Button>
            )}
            {!isInactive && canUpdateStatus && attrs.status === 'running' && (
              <Button variant='outline' onClick={() => handleStatusUpdate('paused')} disabled={statusLoading === 'paused'}>
                <svg width='14' height='14' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2' className='mr-1.5'><rect x='6' y='4' width='4' height='16' /><rect x='14' y='4' width='4' height='16' /></svg>
                {statusLoading === 'paused' ? 'Pausing...' : 'Pause'}
              </Button>
            )}
            {!isInactive && canUpdateStatus && attrs.status === 'paused' && (
              <Button variant='action' onClick={() => handleStatusUpdate('continue')} disabled={statusLoading === 'continue'}>
                <svg width='14' height='14' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2' className='mr-1.5'><polygon points='5 3 19 12 5 21 5 3' /></svg>
                {statusLoading === 'continue' ? 'Resuming...' : 'Resume'}
              </Button>
            )}
            {!isInactive && canEdit && (
              <Button variant='outline' onClick={() => router.push(`/ads/${id}/edit`)}>
                <svg width='14' height='14' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2' className='mr-1.5'><path d='M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7' /><path d='M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z' /></svg>
                Edit
              </Button>
            )}
            {!isInactive && canDelete && (
              <Button variant='danger' onClick={() => setShowDeleteConfirm(true)}>
                <svg width='14' height='14' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2' className='mr-1.5'><path d='M3 6h18' /><path d='M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2' /></svg>
                Delete
              </Button>
            )}
          </div>
        </div>

        <div className='grid grid-cols-[3fr_2fr] gap-6 items-start max-[1200px]:grid-cols-1'>
          <div className='flex flex-col gap-5'>
            <div className='bg-white border border-neutral-200 rounded-xl p-6 shadow-sm'>
              <div className='flex items-center justify-between mb-5'>
                <span className='font-display text-[14px] font-semibold text-neutral-900'>Ad Creative Preview</span>
              </div>
              {bannerUrl ? (
                <div className='relative rounded-xl overflow-hidden h-[160px] mb-4'>
                  <img src={bannerUrl} alt={attrs.ads_campaign_name} className='w-full h-full object-cover' />
                </div>
              ) : (
                <div className='relative rounded-xl overflow-hidden h-[160px] mb-4 flex items-center justify-center bg-gradient-to-br from-neutral-100 to-neutral-200'>
                  <span className='text-[14px] text-neutral-400'>No creative uploaded</span>
                </div>
              )}
              <div className='flex gap-3 text-[12px] text-neutral-500'>
                <span>Type: <strong className='text-neutral-700'>{attrs.is_lottie_file ? 'Lottie' : 'Image'}</strong></span>
                <span>·</span>
                <span>Link Type: <strong className='text-neutral-700'>{formatEnum(attrs.link_type)}</strong></span>
              </div>
            </div>

            <div className='bg-white border border-neutral-200 rounded-xl p-6 shadow-sm'>
              <span className='font-display text-[14px] font-semibold text-neutral-900 block mb-5'>Ad Details</span>
              <div className='grid grid-cols-2 gap-4'>
                <FieldGroup label='Campaign Name' value={attrs.ads_campaign_name} full />
                <FieldGroup label='Ad Code' value={attrs.code} mono />
                <FieldGroup label='Link Type' value={formatEnum(attrs.link_type)} />
                <FieldGroup label='Target URL' value={attrs.outside_link} mono full />
                <FieldGroup label='Promo / Coupon' value={attrs.promo_coupon_to_advertise} />
                <FieldGroup label='Campaign Start' value={formatDate(attrs.start_date)} />
                <FieldGroup label='Campaign End' value={formatDate(attrs.end_date)} />
              </div>
            </div>

            {(attrs.is_search_keywords || attrs.is_search_phrase) && (
              <div className='bg-white border border-neutral-200 rounded-xl p-6 shadow-sm'>
                <span className='font-display text-[14px] font-semibold text-neutral-900 block mb-5'>Targeting</span>
                <div className='space-y-4'>
                  {attrs.is_search_keywords && (
                    <div>
                      <div className='text-[11px] font-semibold uppercase tracking-[0.5px] text-neutral-400 mb-2'>Search Keywords</div>
                      <div className='flex flex-wrap gap-1.5'>
                        {(attrs.search_keywords || []).map(kw => (
                          <span key={kw} className='text-[11px] font-semibold px-2.5 py-1 bg-brand-50 text-brand-600 rounded-full'>{kw}</span>
                        ))}
                      </div>
                    </div>
                  )}
                  {attrs.is_search_phrase && (
                    <div>
                      <div className='text-[11px] font-semibold uppercase tracking-[0.5px] text-neutral-400 mb-2'>Search Phrases</div>
                      <div className='flex flex-wrap gap-1.5'>
                        {(attrs.search_phrase || []).map(ph => (
                          <span key={ph} className='text-[11px] font-semibold px-2.5 py-1 bg-purple-50 text-purple-600 rounded-full'>{ph}</span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          <div className='flex flex-col gap-5'>
            <div className='bg-white border border-neutral-200 rounded-xl p-6 shadow-sm'>
              <div className='font-display text-[14px] font-semibold text-neutral-900 mb-4'>Schedule</div>
              {[
                { label: 'Start Date', value: formatDate(attrs.start_date) },
                { label: 'End Date', value: formatDate(attrs.end_date) },
              ].map((row) => (
                <div key={row.label} className='flex items-center justify-between py-2.5 border-b border-neutral-100 last:border-0'>
                  <span className='text-[12px] text-neutral-500'>{row.label}</span>
                  <span className='text-[13px] font-semibold text-neutral-900'>{row.value || '—'}</span>
                </div>
              ))}
            </div>

            {merchant && (
              <div className='bg-white border border-neutral-200 rounded-xl p-6 shadow-sm'>
                <div className='flex items-center justify-between mb-4'>
                  <span className='font-display text-[14px] font-semibold text-neutral-900'>Merchant</span>
                </div>
                <div className='flex items-center gap-3 p-3.5 bg-[#FAFCFB] border border-neutral-100 rounded-lg'>
                  <div className='w-10 h-10 rounded-lg bg-gradient-to-br from-brand-200 to-brand-400 flex items-center justify-center font-display font-bold text-[14px] text-brand-700 flex-shrink-0'>{merchantInitials}</div>
                  <div>
                    <div className='font-semibold text-[13px] text-neutral-900'>{merchant.name}</div>
                    <div className='text-[11px] text-neutral-400 mt-0.5'>{merchant.email || ''}</div>
                  </div>
                </div>
              </div>
            )}

            <ActivityLogCard adId={id} />
          </div>
        </div>

        <div className='bg-white border border-neutral-200 rounded-xl p-6 shadow-sm mt-6'>
          <div className='text-[14px] font-semibold text-neutral-900 mb-4 font-display'>Activity History</div>
          <ActivityTimeline modelType='ad' modelId={id} maxItems={10} />
        </div>
      </div>
    </AppLayout>
  )
}

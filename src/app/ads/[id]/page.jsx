'use client'

import { useParams, useRouter } from 'next/navigation'
import AppLayout from '@/components/layout/AppLayout'
import StatusBadge from '@/components/ui/StatusBadge'
import PageSkeleton from '@/components/ui/PageSkeleton'
import useDetail from '@/hooks/useDetail'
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
  const { data: rawAd, isLoading } = useDetail(ENDPOINTS.ads.detail, id)

  if (isLoading) return <PageSkeleton />
  if (!rawAd) return <div className='p-6 text-center text-[13px] text-neutral-400'>Ad not found.</div>

  const attrs = rawAd?.data?.attributes ?? rawAd?.attributes ?? rawAd ?? {}
  const rels = rawAd?.data?.relationships ?? rawAd?.relationships ?? {}
  const meta = rawAd?.data?.meta ?? rawAd?.meta ?? {}

  const merchant = rels?.merchant?.data?.attributes ?? rels?.merchant?.attributes ?? rels?.merchant ?? null
  const category = rels?.adsCategory?.data?.attributes ?? rels?.adsCategory?.attributes ?? rels?.adsCategory ?? null
  const bannerUrl = meta?.media?.ads_banners ?? null
  const merchantInitials = merchant?.name ? merchant.name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase() : '—'

  return (
    <AppLayout breadcrumbs={['Management', 'Ads & Promos', 'Ad Detail']}>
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

            <div className='bg-white border border-neutral-200 rounded-xl p-6 shadow-sm'>
              <span className='font-display text-[14px] font-semibold text-neutral-900 block mb-4'>Admin Notes &amp; Remarks</span>
              {attrs.notes ? (
                <div className='bg-[#FEF3C7] border border-[#FDE68A] rounded-lg p-3 mb-3'>
                  <div className='text-[11px] font-semibold text-neutral-500 uppercase tracking-wide mb-1'>Notes</div>
                  <div className='text-[13px] text-neutral-800'>{attrs.notes}</div>
                </div>
              ) : null}
              {attrs.remarks ? (
                <div className='bg-neutral-50 border border-neutral-200 rounded-lg p-3'>
                  <div className='text-[11px] font-semibold text-neutral-500 uppercase tracking-wide mb-1'>Remarks</div>
                  <div className='text-[13px] text-neutral-800'>{attrs.remarks}</div>
                </div>
              ) : null}
              {!attrs.notes && !attrs.remarks && (
                <div className='text-center py-4 text-[13px] text-neutral-400'>No notes or remarks</div>
              )}
            </div>

            <div className='bg-white border border-neutral-200 rounded-xl p-6 shadow-sm'>
              <span className='font-display text-[14px] font-semibold text-neutral-900 block mb-4'>Checklist</span>
              <div className='space-y-2'>
                {[
                  { label: 'I Understand Terms', checked: attrs.i_understand },
                  { label: 'Spoken to Client', checked: attrs.is_spoken_to_client },
                  { label: 'Payment Obtained', checked: attrs.is_obtain_payment },
                ].map(item => (
                  <div key={item.label} className='flex items-center gap-2.5 text-[13px]'>
                    <span className={`w-4 h-4 rounded border flex items-center justify-center ${item.checked ? 'bg-brand-500 border-brand-500 text-white' : 'border-neutral-300 bg-white'}`}>
                      {item.checked && <svg width='10' height='10' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='3'><polyline points='20 6 9 17 4 12' /></svg>}
                    </span>
                    <span className='text-neutral-700'>{item.label}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className='bg-white border border-neutral-200 rounded-xl p-6 shadow-sm'>
              <span className='font-display text-[14px] font-semibold text-neutral-900 block mb-3'>Audit</span>
              <div className='space-y-2 text-[12px]'>
                <div className='flex justify-between'>
                  <span className='text-neutral-500'>Created</span>
                  <span className='text-neutral-700'>{formatDate(attrs.created_at)}</span>
                </div>
                <div className='flex justify-between'>
                  <span className='text-neutral-500'>Updated</span>
                  <span className='text-neutral-700'>{formatDate(attrs.updated_at)}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  )
}

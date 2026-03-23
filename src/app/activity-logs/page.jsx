'use client'

import { useMemo } from 'react'
import { useQueryState, parseAsString, parseAsInteger } from 'nuqs'
import AppLayout from '@/components/layout/AppLayout'
import PageHeader from '@/components/ui/PageHeader'
import DataTable from '@/components/ui/DataTable'
import Pagination from '@/components/ui/Pagination'
import PageSkeleton from '@/components/ui/PageSkeleton'
import useList from '@/hooks/useList'
import useDebouncedValue from '@/hooks/useDebouncedValue'
import { ENDPOINTS } from '@/lib/endpoints'

const EVENT_COLORS = {
  created: 'bg-success-light text-success',
  updated: 'bg-info-light text-info',
  deleted: 'bg-error/10 text-error',
}

const MODEL_TYPE_OPTIONS = [
  { label: 'All Models', value: '' },
  { label: 'Merchant', value: 'App\\Models\\Merchant' },
  { label: 'User', value: 'App\\Models\\User' },
  { label: 'Role', value: 'Spatie\\Permission\\Models\\Role' },
  { label: 'Ad', value: 'App\\Models\\Ads' },
  { label: 'Promotion', value: 'App\\Models\\Promotion' },
  { label: 'Store Review', value: 'App\\Models\\StoreReview' },
  { label: 'Business Organization', value: 'App\\Models\\BusinessOrganization' },
  { label: 'Line of Business', value: 'App\\Models\\LineOfBusiness' },
  { label: 'Customer', value: 'App\\Models\\Customer' },
  { label: 'Address', value: 'App\\Models\\Address' },
]

const EVENT_OPTIONS = [
  { label: 'All Events', value: '' },
  { label: 'Created', value: 'created' },
  { label: 'Updated', value: 'updated' },
  { label: 'Deleted', value: 'deleted' },
]

function formatTimestamp (dateStr) {
  if (!dateStr) return '\u2014'
  const d = new Date(dateStr)
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' })
}

function getModelLabel (type) {
  if (!type) return '\u2014'
  return type.split('\\').pop().replace(/([A-Z])/g, ' $1').trim()
}

export default function ActivityLogsPage () {
  const [page, setPage] = useQueryState('page', parseAsInteger.withDefault(1))
  const [search, setSearch] = useQueryState('q', parseAsString.withDefault(''))
  const [modelType, setModelType] = useQueryState('model', parseAsString.withDefault(''))
  const [event, setEvent] = useQueryState('event', parseAsString.withDefault(''))
  const debouncedSearch = useDebouncedValue(search, 300)

  const { data: apiData, meta, isLoading, isValidating, isFirstLoad, error } = useList(ENDPOINTS.activityLogs.list, {
    params: {
      page,
      'filter[subject_type]': modelType || undefined,
      'filter[event]': event || undefined,
    }
  })

  const rows = useMemo(() => {
    if (!apiData || apiData.length === 0) return []
    return apiData.map((item) => {
      const attrs = item.attributes || item
      return {
        id: item.id,
        causer_name: attrs.causer_name || 'System',
        causer_email: attrs.causer_email || '',
        event: attrs.event || '\u2014',
        subject_type: attrs.subject_type || '',
        subject_label: attrs.subject_label || '',
        description: attrs.description || '',
        created_at: attrs.created_at,
        properties: attrs.properties,
      }
    })
  }, [apiData])

  const filteredRows = useMemo(() => {
    if (!debouncedSearch) return rows
    const q = debouncedSearch.toLowerCase()
    return rows.filter((r) =>
      r.causer_name.toLowerCase().includes(q) ||
      r.causer_email.toLowerCase().includes(q) ||
      r.description.toLowerCase().includes(q) ||
      r.event.toLowerCase().includes(q)
    )
  }, [rows, debouncedSearch])

  const columns = [
    {
      header: 'Date',
      key: 'created_at',
      width: '180px',
      render: (row) => (
        <span className='text-[13px] text-neutral-500'>{formatTimestamp(row.created_at)}</span>
      )
    },
    {
      header: 'User',
      key: 'causer_name',
      render: (row) => (
        <div>
          <div className='text-[13px] font-semibold text-neutral-900'>{row.causer_name}</div>
          {row.causer_email && <div className='text-[11px] text-neutral-400'>{row.causer_email}</div>}
        </div>
      )
    },
    {
      header: 'Action',
      key: 'event',
      width: '100px',
      render: (row) => (
        <span className={`inline-flex items-center text-[11px] font-semibold px-2 py-0.5 rounded-full capitalize ${EVENT_COLORS[row.event] || 'bg-neutral-100 text-neutral-600'}`}>
          {row.event}
        </span>
      )
    },
    {
      header: 'Model',
      key: 'subject_type',
      render: (row) => (
        <span className='text-[13px] text-neutral-700'>{getModelLabel(row.subject_type)}</span>
      )
    },
    {
      header: 'Description',
      key: 'description',
      render: (row) => (
        <span className='text-[13px] text-neutral-600 truncate max-w-[300px] block'>
          {row.description || `${row.event} ${row.subject_label || getModelLabel(row.subject_type)}`}
        </span>
      )
    },
  ]

  if (isFirstLoad) return (
    <AppLayout breadcrumbs={['Admin', 'Activity Logs']}>
      <PageSkeleton />
    </AppLayout>
  )

  return (
    <AppLayout breadcrumbs={['Admin', 'Activity Logs']}>
      <div className='pb-4 max-w-[1400px]'>
        <PageHeader
          title='Activity Logs'
          subtitle='Track all changes and actions across the platform'
        />

        <div className='bg-surface-base border border-neutral-200 rounded-lg p-3.5 flex items-center gap-3 mb-5 flex-wrap'>
          <div className='relative'>
            <svg
              width='14'
              height='14'
              viewBox='0 0 24 24'
              fill='none'
              stroke='currentColor'
              strokeWidth='2'
              className='absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400'
            >
              <circle cx='11' cy='11' r='8' />
              <line x1='21' y1='21' x2='16.65' y2='16.65' />
            </svg>
            <input
              type='text'
              placeholder='Search by user or description...'
              value={search}
              onChange={(e) => { setSearch(e.target.value || null); setPage(null) }}
              className='w-[280px] bg-neutral-50 border border-neutral-200 rounded-md py-2 pl-9 pr-3 text-[13px] text-neutral-700 outline-none font-body placeholder:text-neutral-400 focus:border-action focus:ring-1 focus:ring-action/20 transition-colors'
            />
          </div>
          <select
            value={modelType}
            onChange={(e) => { setModelType(e.target.value || null); setPage(null) }}
            aria-label='Filter by model type'
            className='h-[34px] bg-neutral-50 border border-neutral-200 rounded-md px-3 text-[12px] font-medium text-neutral-600 outline-none cursor-pointer font-body focus:border-action'
          >
            {MODEL_TYPE_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>{opt.label}</option>
            ))}
          </select>
          <select
            value={event}
            onChange={(e) => { setEvent(e.target.value || null); setPage(null) }}
            aria-label='Filter by event type'
            className='h-[34px] bg-neutral-50 border border-neutral-200 rounded-md px-3 text-[12px] font-medium text-neutral-600 outline-none cursor-pointer font-body focus:border-action'
          >
            {EVENT_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>{opt.label}</option>
            ))}
          </select>
        </div>

        <div className='bg-surface-base border border-neutral-200 rounded-lg shadow-sm overflow-hidden'>
          <div className='px-5 py-4 border-b border-neutral-100 flex items-center justify-between'>
            <span className='text-[14px] font-semibold text-neutral-900 font-display'>All Activity</span>
            <span className='text-[12px] text-neutral-400'>
              {meta?.total != null ? `Showing ${filteredRows.length} of ${meta.total} logs` : `${filteredRows.length} logs`}
            </span>
          </div>
          {error && !isLoading && (
            <div className='px-5 py-3 bg-error/5 border-b border-error/10'>
              <p className='text-[13px] text-error font-medium'>Unable to load activity logs. Please try again later.</p>
            </div>
          )}
          <DataTable
            columns={columns}
            rows={filteredRows}
            loading={isLoading}
            validating={isValidating}
          />
          <Pagination
            page={meta?.current_page || page}
            totalPages={meta?.last_page || 1}
            total={meta?.total || 0}
            perPage={meta?.per_page || 15}
            onPageChange={setPage}
          />
        </div>
      </div>
    </AppLayout>
  )
}

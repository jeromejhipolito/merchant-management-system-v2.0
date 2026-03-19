'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import * as Accordion from '@radix-ui/react-accordion'
import DataTable from '@/components/ui/DataTable'
import StatusBadge from '@/components/ui/StatusBadge'
import Pagination from '@/components/ui/Pagination'
import useList from '@/hooks/useList'
import api from '@/lib/api'
import { ENDPOINTS } from '@/lib/endpoints'

const statusOptions = [
  { label: 'All Statuses', value: '' },
  { label: 'Unclaimed', value: 'unclaimed' },
  { label: 'Claimed', value: 'claimed' },
  { label: 'Redeemed', value: 'redeemed' },
  { label: 'Expired', value: 'expired' },
  { label: 'Validity Expired', value: 'expired_validity' },
]

function formatDate (dateStr) {
  if (!dateStr) return '—'
  const cleaned = String(dateStr).trim().split(' ')[0]
  const d = new Date(cleaned + 'T00:00:00')
  if (isNaN(d.getTime())) return dateStr
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
}

function formatDateTime (dateStr) {
  if (!dateStr) return '—'
  const d = new Date(dateStr)
  if (isNaN(d.getTime())) return dateStr
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit' })
}

export default function CouponCodesSection ({ promotionId, showToast }) {
  const router = useRouter()
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [page, setPage] = useState(1)
  const [codeSort, setCodeSort] = useState('-updated_at')
  const [localSearch, setLocalSearch] = useState('')
  const timerRef = useRef(null)

  function handleSearchChange (e) {
    const v = e.target.value
    setLocalSearch(v)
    if (timerRef.current) clearTimeout(timerRef.current)
    timerRef.current = setTimeout(() => {
      setSearch(v)
      setPage(1)
    }, 300)
  }

  useEffect(() => {
    return () => { if (timerRef.current) clearTimeout(timerRef.current) }
  }, [])

  const { data: codes, meta, isLoading } = useList(ENDPOINTS.promotions.coupons(promotionId), {
    params: {
      page,
      per_page: 10,
      'filter[reference_number]': search || undefined,
      'filter[status]': statusFilter || undefined,
      sort: codeSort || '-updated_at'
    }
  })

  const handleExport = useCallback(async () => {
    const filterParams = {
      'filter[reference_number]': search || undefined,
      'filter[status]': statusFilter || undefined
    }
    try {
      const response = await api.get(ENDPOINTS.promotions.exportCoupons(promotionId), {
        params: filterParams
      })
      if (typeof response.data !== 'string') throw new Error('Not CSV')
      const blob = new Blob([response.data], { type: 'text/csv' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `coupon-codes-${promotionId}-${new Date().toISOString().slice(0, 10)}.csv`
      a.click()
      URL.revokeObjectURL(url)
      showToast?.({ title: 'Export complete', description: 'Coupon codes exported successfully' })
    } catch {
      try {
        const response = await api.get(ENDPOINTS.promotions.coupons(promotionId), {
          params: { per_page: 1000, ...filterParams }
        })
        const rows = response?.data?.data || response?.data || []
        if (!rows.length) {
          showToast?.({ title: 'No data', description: 'No coupon codes to export', variant: 'error' })
          return
        }
        const headers = ['Reference Number', 'Status', 'Claimed By', 'Claimed Date', 'Redeemed Date', 'Validity Date', 'Created At']
        const csvRows = rows.map((r) => {
          const attr = r.attributes || r
          return [
            attr.reference_number,
            attr.status,
            attr.claimed_by || '',
            attr.claimed_date || '',
            attr.redeemed_date || '',
            attr.validity_date || '',
            attr.created_at || ''
          ].map((v) => `"${String(v ?? '').replace(/"/g, '""')}"`).join(',')
        })
        const csv = [headers.join(','), ...csvRows].join('\n')
        const blob = new Blob([csv], { type: 'text/csv' })
        const url = URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = `coupon-codes-${promotionId}-${new Date().toISOString().slice(0, 10)}.csv`
        a.click()
        URL.revokeObjectURL(url)
        showToast?.({ title: 'Export complete', description: `${rows.length} coupon codes exported` })
      } catch {
        showToast?.({ title: 'Export failed', description: 'Could not export coupon codes', variant: 'error' })
      }
    }
  }, [promotionId, search, statusFilter, showToast])

  const columns = [
    {
      header: 'Reference Number',
      key: 'reference_number',
      sortKey: 'reference_number',
      render: (row) => (
        <span className='font-mono text-[13px] font-semibold text-neutral-900 bg-neutral-100 px-2 py-0.5 rounded'>
          {row.reference_number || '—'}
        </span>
      )
    },
    {
      header: 'Status',
      key: 'status',
      sortKey: 'status',
      render: (row) => <StatusBadge status={row.status} />
    },
    {
      header: 'Claimed By',
      key: 'claimed_by',
      render: (row) => (
        <span className='text-[13px] text-neutral-700'>
          {row.claimed_by || '—'}
        </span>
      )
    },
    {
      header: 'Claimed Date',
      key: 'claimed_date',
      sortKey: 'claimed_date',
      render: (row) => (
        <span className='text-[13px] text-neutral-600'>{formatDateTime(row.claimed_date)}</span>
      )
    },
    {
      header: 'Redeemed Date',
      key: 'redeemed_date',
      render: (row) => (
        <span className='text-[13px] text-neutral-600'>{formatDateTime(row.redeemed_date)}</span>
      )
    },
    {
      header: 'Validity Date',
      key: 'validity_date',
      render: (row) => (
        <span className='text-[13px] text-neutral-600'>{formatDate(row.validity_date)}</span>
      )
    }
  ]

  const total = meta?.total || 0

  return (
    <Accordion.Root type='single' defaultValue='coupon-codes' collapsible className='bg-white border border-neutral-200 rounded-xl overflow-hidden shadow-sm'>
      <Accordion.Item value='coupon-codes'>
        <Accordion.Trigger className='group flex items-center justify-between w-full py-4 px-6 text-left bg-transparent border-none cursor-pointer hover:bg-neutral-50/60 transition-colors'>
          <div className='flex items-center gap-3'>
            <div className='w-8 h-8 rounded-lg bg-brand-50 text-brand-600 flex items-center justify-center flex-shrink-0'>
              <svg width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='1.8' strokeLinecap='round' strokeLinejoin='round'>
                <path d='M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z' />
                <line x1='7' y1='7' x2='7.01' y2='7' />
              </svg>
            </div>
            <h2 className='font-display text-[14px] font-semibold text-neutral-900 m-0'>Generated Coupon Codes</h2>
            <span className='text-[11px] font-semibold px-2 py-0.5 bg-neutral-100 text-neutral-600 rounded-full'>
              {total}
            </span>
          </div>
          <svg width='14' height='14' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2' strokeLinecap='round' strokeLinejoin='round' className='transition-transform duration-200 group-data-[state=open]:rotate-180 text-neutral-400'>
            <polyline points='6 9 12 15 18 9' />
          </svg>
        </Accordion.Trigger>
        <Accordion.Content className='overflow-hidden data-[state=open]:animate-accordion-down data-[state=closed]:animate-accordion-up'>
          <div className='px-6 pb-5'>
            <div className='flex items-center gap-3 mb-4 flex-wrap'>
              <div className='relative'>
                <svg className='absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400 pointer-events-none' width='14' height='14' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2' strokeLinecap='round' strokeLinejoin='round'>
                  <circle cx='11' cy='11' r='8' /><line x1='21' y1='21' x2='16.65' y2='16.65' />
                </svg>
                <input
                  type='text'
                  placeholder='Search by reference number...'
                  value={localSearch}
                  onChange={handleSearchChange}
                  className='w-[240px] bg-neutral-50 border border-neutral-200 rounded-md py-2 pl-9 pr-3 text-[13px] text-neutral-700 outline-none font-body placeholder:text-neutral-400 focus:border-action focus:ring-1 focus:ring-action/20 transition-colors'
                />
              </div>
              <select
                value={statusFilter}
                onChange={(e) => { setStatusFilter(e.target.value); setPage(1) }}
                className='bg-neutral-50 border border-neutral-200 rounded-md py-2 px-3 text-[13px] text-neutral-700 outline-none font-body focus:border-action focus:ring-1 focus:ring-action/20 transition-colors cursor-pointer'
              >
                {statusOptions.map((opt) => (
                  <option key={opt.value} value={opt.value}>{opt.label}</option>
                ))}
              </select>
              <div className='flex-1' />
              <button
                onClick={handleExport}
                className='inline-flex items-center gap-1.5 px-3 py-2 rounded-md text-[13px] font-medium text-neutral-600 bg-transparent border border-neutral-200 cursor-pointer hover:bg-neutral-50 transition-colors'
              >
                <svg width='13' height='13' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='1.8' strokeLinecap='round' strokeLinejoin='round'>
                  <path d='M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4' />
                  <polyline points='7 10 12 15 17 10' />
                  <line x1='12' y1='15' x2='12' y2='3' />
                </svg>
                Export
              </button>
            </div>

            <DataTable
              columns={columns}
              rows={codes}
              loading={isLoading}
              sort={codeSort}
              onSort={(s) => { setCodeSort(s || '-updated_at'); setPage(1) }}
              onRowClick={(row) => router.push(`/coupons/${promotionId}/codes/${row.reference_number}`)}
              emptyState={
                <div className='px-4 py-12 text-center'>
                  <div className='w-10 h-10 rounded-full bg-neutral-100 flex items-center justify-center mx-auto mb-2.5'>
                    <svg width='18' height='18' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='1.5' strokeLinecap='round' strokeLinejoin='round' className='text-neutral-400'>
                      <path d='M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z' />
                      <line x1='7' y1='7' x2='7.01' y2='7' />
                    </svg>
                  </div>
                  <div className='text-[13px] font-semibold text-neutral-600 mb-0.5'>No coupon codes found</div>
                  <div className='text-[12px] text-neutral-400'>
                    {search || statusFilter ? 'Try adjusting your search or filter.' : 'No coupon codes have been generated yet.'}
                  </div>
                </div>
              }
            />

            {total > 0 && (
              <Pagination
                page={meta?.current_page || page}
                totalPages={meta?.last_page || 1}
                total={total}
                perPage={meta?.per_page || 15}
                onPageChange={setPage}
              />
            )}
          </div>
        </Accordion.Content>
      </Accordion.Item>
    </Accordion.Root>
  )
}

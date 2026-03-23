'use client'

import { useState, useRef, useCallback, useEffect } from 'react'
import { useQueryState, parseAsString, parseAsInteger } from 'nuqs'
import { useRouter } from 'next/navigation'
import AppLayout from '@/components/layout/AppLayout'
import PageHeader from '@/components/ui/PageHeader'
import KPIStrip from '@/components/ui/KPIStrip'
import StatusBadge from '@/components/ui/StatusBadge'
import Pagination from '@/components/ui/Pagination'
import Button from '@/components/ui/Button'
import Sheet from '@/components/ui/Sheet'
import FormField from '@/components/ui/FormField'
import Input from '@/components/ui/Input'
import DataTable from '@/components/ui/DataTable'
import ImageCropper from '@/components/ui/ImageCropper'
import PageSkeleton from '@/components/ui/PageSkeleton'
import EmptyState from '@/components/ui/EmptyState'
import Toast from '@/components/ui/Toast'
import useList from '@/hooks/useList'
import useToast from '@/hooks/useToast'
import useDebouncedValue from '@/hooks/useDebouncedValue'
import { ENDPOINTS } from '@/lib/endpoints'
import api from '@/lib/api'

const defaultKpis = [
  {
    label: 'Total Organizations',
    value: '—',
    color: 'blue',
    icon: <path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z" />,
  },
  {
    label: 'Active',
    value: '—',
    color: 'green',
    icon: <><circle cx="12" cy="12" r="10" /><polyline points="9 11 12 14 22 4" /></>,
  },
  {
    label: 'Inactive',
    value: '—',
    color: 'amber',
    icon: <><circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="12" /><line x1="12" y1="16" x2="12.01" y2="16" /></>,
  },
]

const orgIconColors = [
  { bg: 'bg-action-light', text: 'text-action' },
  { bg: 'bg-info-light', text: 'text-info' },
  { bg: 'bg-warning-light', text: 'text-warning' },
  { bg: 'bg-[#F3E8FF]', text: 'text-[#7C3AED]' },
  { bg: 'bg-error-light', text: 'text-error' },
  { bg: 'bg-success-light', text: 'text-success' },
  { bg: 'bg-warning-light', text: 'text-[#92400E]' },
  { bg: 'bg-info-light', text: 'text-[#1D4ED8]' },
  { bg: 'bg-error-light', text: 'text-[#B91C1C]' },
]

function OrgCard({ org, index, onEdit, onView, onToggleStatus }) {
  const iconColor = orgIconColors[index % orgIconColors.length]
  return (
    <div className="bg-surface-base border border-neutral-200 rounded-xl shadow-sm overflow-hidden transition-all hover:shadow-md hover:-translate-y-px">
      <div className="p-4 flex items-start gap-3">
        {org.logo_url ? (
          <img src={org.logo_url} alt={org.name} className="w-10 h-10 rounded-lg object-cover flex-shrink-0 border border-neutral-200" />
        ) : (
          <div className={`w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 ${iconColor.bg} ${iconColor.text}`}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <rect x="2" y="7" width="20" height="14" rx="2" /><path d="M16 21V5a2 2 0 00-2-2h-4a2 2 0 00-2 2v16" />
            </svg>
          </div>
        )}
        <div className="flex-1 min-w-0">
          <div className="font-semibold text-[14px] text-neutral-900 truncate">{org.name}</div>
          {org.code && <div className="text-[11px] text-neutral-400 font-mono mt-0.5">{org.code}</div>}
        </div>
        <StatusBadge status={org.status} />
      </div>

      <div className="px-4 pb-3 flex items-center gap-3">
        {org.description && (
          <p className="text-[12px] text-neutral-500 line-clamp-2 flex-1">{org.description}</p>
        )}
        {!org.description && <div className="flex-1" />}
        <div className="flex items-center gap-1.5 px-2 py-1 rounded-md bg-neutral-50 border border-neutral-100 flex-shrink-0">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="text-neutral-400"><path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z" /><polyline points="9 22 9 12 15 12 15 22" /></svg>
          <span className="text-[12px] font-semibold text-neutral-700">{org.merchants_count ?? 0}</span>
          <span className="text-[11px] text-neutral-400">merchants</span>
        </div>
      </div>

      <div className="px-4 py-3 border-t border-neutral-100 flex items-center justify-between">
        <div className="flex items-center gap-1.5 text-[12px] text-neutral-400">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2" /><circle cx="12" cy="7" r="4" /></svg>
          {org.created_by || '—'}
        </div>
        <div className="flex items-center gap-1.5">
          <button
            onClick={() => onToggleStatus?.(org)}
            className={`px-2.5 py-1.5 text-[12px] font-medium border rounded-md transition-colors cursor-pointer ${org.status === 'active' ? 'text-error border-error/30 bg-error-light hover:bg-error/15' : 'text-success border-success/30 bg-success-light hover:bg-success/15'}`}
          >
            {org.status === 'active' ? 'Deactivate' : 'Activate'}
          </button>
          <button onClick={() => onEdit?.(org)} className="px-2.5 py-1.5 text-[12px] font-medium text-neutral-600 border border-neutral-200 rounded-md bg-surface-base hover:bg-neutral-50 transition-colors cursor-pointer">Edit</button>
          <button onClick={() => onView?.(org)} className="px-2.5 py-1.5 text-[12px] font-medium text-action border border-action/30 rounded-md bg-action-light hover:bg-action/15 transition-colors cursor-pointer">View</button>
        </div>
      </div>
    </div>
  )
}

function cropAndCompress (file, size = 300, maxBytes = 2 * 1024 * 1024) {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => {
      const canvas = document.createElement('canvas')
      canvas.width = size
      canvas.height = size
      const ctx = canvas.getContext('2d')
      const min = Math.min(img.width, img.height)
      const sx = (img.width - min) / 2
      const sy = (img.height - min) / 2
      ctx.drawImage(img, sx, sy, min, min, 0, 0, size, size)

      let quality = 0.92
      function tryCompress () {
        canvas.toBlob(
          (blob) => {
            if (!blob) return reject(new Error('Failed to compress image'))
            if (blob.size <= maxBytes || quality <= 0.1) {
              const ext = blob.type === 'image/png' ? '.png' : '.jpg'
              resolve(new File([blob], `logo${ext}`, { type: blob.type }))
            } else {
              quality -= 0.1
              tryCompress()
            }
          },
          'image/jpeg',
          quality
        )
      }
      tryCompress()
    }
    img.onerror = () => reject(new Error('Failed to load image'))
    img.src = URL.createObjectURL(file)
  })
}

function LogoCropper ({ value, onChange, existingUrl }) {
  const inputRef = useRef(null)
  const [preview, setPreview] = useState(existingUrl || null)
  const [cropSrc, setCropSrc] = useState(null)
  const [cropFileName, setCropFileName] = useState('')

  useEffect(() => {
    if (!value) setPreview(existingUrl || null)
  }, [existingUrl, value])

  const handleFile = useCallback((e) => {
    const file = e.target.files?.[0]
    if (!file) return
    setCropSrc(URL.createObjectURL(file))
    setCropFileName(file.name)
  }, [])

  const handleCropDone = useCallback((croppedFile, croppedUrl) => {
    setPreview(croppedUrl)
    onChange(croppedFile)
    setCropSrc(null)
    setCropFileName('')
  }, [onChange])

  function handleRemove () {
    setPreview(null)
    onChange(null)
    if (inputRef.current) inputRef.current.value = ''
  }

  return (
    <div className='flex items-center gap-4'>
      {preview ? (
        <div className='relative w-[60px] h-[60px] rounded-lg overflow-hidden border border-neutral-200 flex-shrink-0'>
          <img src={preview} alt='Logo preview' className='w-full h-full object-cover' />
          <button
            type='button'
            onClick={handleRemove}
            className='absolute -top-0.5 -right-0.5 w-5 h-5 bg-error text-white rounded-full flex items-center justify-center text-[11px] leading-none shadow cursor-pointer hover:bg-error/80'
          >
            ×
          </button>
        </div>
      ) : (
        <div className='w-[60px] h-[60px] rounded-lg border-2 border-dashed border-neutral-200 flex items-center justify-center flex-shrink-0'>
          <svg width='20' height='20' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='1.5' className='text-neutral-300'>
            <rect x='3' y='3' width='18' height='18' rx='2' /><circle cx='8.5' cy='8.5' r='1.5' /><polyline points='21 15 16 10 5 21' />
          </svg>
        </div>
      )}
      {cropSrc && (
        <ImageCropper
          src={cropSrc}
          fileName={cropFileName}
          aspect={1}
          outputWidth={300}
          outputHeight={300}
          onCropDone={handleCropDone}
          onCancel={() => { setCropSrc(null); setCropFileName(''); if (inputRef.current) inputRef.current.value = '' }}
        />
      )}
      <div className='flex-1'>
        <button
          type='button'
          onClick={() => inputRef.current?.click()}
          className='px-3 py-1.5 text-[12px] font-medium text-action border border-action/30 rounded-md bg-action-light hover:bg-action/15 transition-colors cursor-pointer'
        >
          {preview ? 'Change Image' : 'Upload Image'}
        </button>
        <p className='text-[11px] text-neutral-400 mt-1'>Square 1:1 ratio, 300×300px. Max 2MB.</p>
        <input ref={inputRef} type='file' accept='image/*' onChange={handleFile} className='hidden' />
      </div>
    </div>
  )
}

function ConfirmDialog ({ open, onConfirm, onCancel, title, message, confirmLabel, variant }) {
  if (!open) return null
  return (
    <div className='fixed inset-0 z-[60] flex items-center justify-center'>
      <div className='absolute inset-0 bg-black/40' onClick={onCancel} />
      <div className='relative bg-white rounded-xl shadow-xl max-w-[400px] w-full mx-4 p-6'>
        <h3 className='text-[16px] font-semibold text-neutral-900 mb-2'>{title}</h3>
        <p className='text-[13px] text-neutral-600 mb-5'>{message}</p>
        <div className='flex items-center justify-end gap-2'>
          <button onClick={onCancel} className='px-4 py-2 text-[13px] font-medium text-neutral-700 border border-neutral-200 rounded-lg hover:bg-neutral-50 cursor-pointer'>Cancel</button>
          <button onClick={onConfirm} className={`px-4 py-2 text-[13px] font-medium text-white rounded-lg cursor-pointer ${variant === 'danger' ? 'bg-error hover:bg-error/90' : 'bg-action hover:bg-action/90'}`}>{confirmLabel || 'Confirm'}</button>
        </div>
      </div>
    </div>
  )
}

function OrgFormSheet ({ open, onClose, org, onSave, showToast }) {
  const [isSaving, setIsSaving] = useState(false)
  const [formError, setFormError] = useState(null)
  const [logoFile, setLogoFile] = useState(null)
  const [isDirty, setIsDirty] = useState(false)
  const [showDirtyConfirm, setShowDirtyConfirm] = useState(false)
  const isEdit = !!org

  function handleFieldChange () {
    if (!isDirty) setIsDirty(true)
  }

  function handleClose () {
    if (isDirty) {
      setShowDirtyConfirm(true)
    } else {
      onClose?.()
    }
  }

  async function handleSubmit (e) {
    e.preventDefault()
    if (isSaving) return
    const formData = new FormData(e.target)
    formData.delete('logo')
    if (logoFile) formData.append('logo', logoFile)
    setIsSaving(true)
    setFormError(null)
    try {
      let response
      if (isEdit) {
        formData.append('_method', 'PUT')
        response = await api.post(ENDPOINTS.business.detail(org.uuid), formData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        })
      } else {
        response = await api.post(ENDPOINTS.business.list, formData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        })
      }
      const savedName = response?.data?.data?.attributes?.name || formData.get('name') || 'Organization'
      showToast?.({ title: isEdit ? 'Organization updated' : 'Organization created', description: `${savedName} saved successfully` })
      setIsDirty(false)
      onSave?.()
      onClose?.()
    } catch (err) {
      const errors = err.errors
      const msg = errors
        ? Object.values(errors).flat().join('\n')
        : err.message || 'Something went wrong. Please try again.'
      setFormError(msg)
      showToast?.({ title: 'Error', description: errors ? Object.values(errors).flat()[0] : msg, variant: 'error' })
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <>
      <ConfirmDialog
        open={showDirtyConfirm}
        title='Unsaved changes'
        message='You have unsaved changes. Are you sure you want to close without saving?'
        confirmLabel='Discard'
        variant='danger'
        onConfirm={() => { setShowDirtyConfirm(false); setIsDirty(false); onClose?.() }}
        onCancel={() => setShowDirtyConfirm(false)}
      />
      <Sheet
        open={open}
        onClose={handleClose}
        title={isEdit ? 'Edit Organization' : 'Add Organization'}
        description={isEdit ? `Editing: ${org?.name}` : 'Create a new business organization'}
        footer={
          <>
            <Button variant='outline' type='button' onClick={handleClose}>Cancel</Button>
            <Button type='submit' form='org-form' disabled={isSaving}>
              {isSaving ? 'Saving...' : isEdit ? 'Save Changes' : 'Create'}
            </Button>
          </>
        }
      >
        <form id='org-form' onSubmit={handleSubmit} onChange={handleFieldChange} className='space-y-4'>
          {formError && (
            <div className='text-[13px] text-error bg-error-light border border-error/20 rounded-lg px-3 py-2'>
              {formError.includes('\n')
                ? <ul className='list-disc list-inside space-y-0.5'>{formError.split('\n').map((e, i) => <li key={i}>{e}</li>)}</ul>
                : formError}
            </div>
          )}
          <FormField label='Organization Name' required>
            <Input name='name' defaultValue={org?.name} placeholder='Business or corporation name' required />
          </FormField>
          <FormField label='Description'>
            <textarea
              name='description'
              defaultValue={org?.description}
              placeholder='Brief description of the organization'
              rows={3}
              className='w-full px-3 py-2 text-[13px] bg-white border border-neutral-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-400 resize-none'
            />
          </FormField>
          <FormField label='Logo'>
            <LogoCropper value={logoFile} onChange={(f) => { setLogoFile(f); handleFieldChange() }} existingUrl={org?.logo_url} />
          </FormField>
        </form>
      </Sheet>
    </>
  )
}

export default function BusinessManagementPage() {
  const router = useRouter()
  const [search, setSearch] = useQueryState('q', parseAsString.withDefault(''))
  const [typeFilter] = useQueryState('type', parseAsString.withDefault(''))
  const [statusFilter, setStatusFilter] = useQueryState('status', parseAsString.withDefault(''))
  const [page, setPage] = useQueryState('page', parseAsInteger.withDefault(1))
  const [sortBy, setSortBy] = useQueryState('sort', parseAsString.withDefault('-created_at'))
  const [view, setView] = useQueryState('view', parseAsString.withDefault('cards'))
  const [sheetOpen, setSheetOpen] = useState(false)
  const [editOrg, setEditOrg] = useState(null)
  const [sheetKey, setSheetKey] = useState(0)
  const [toggleConfirm, setToggleConfirm] = useState(null)
  const { toast, showToast, dismissToast } = useToast()
  const debouncedSearch = useDebouncedValue(search, 300)

  const { data: apiData, meta, isLoading, isFirstLoad, isValidating, error, refresh } = useList(ENDPOINTS.business.list, {
    params: {
      page,
      sort: sortBy || '-created_at',
      'filter[q]': debouncedSearch || undefined,
      'filter[status]': statusFilter || undefined
    }
  })

  function requestToggleStatus (org) {
    setToggleConfirm(org)
  }

  async function handleToggleStatus () {
    const org = toggleConfirm
    if (!org) return
    setToggleConfirm(null)
    try {
      await api.post(ENDPOINTS.business.toggleStatus(org.uuid))
      refresh()
      showToast({ title: 'Status updated', description: `${org.name} is now ${org.status === 'active' ? 'inactive' : 'active'}` })
    } catch (err) {
      showToast({ title: 'Error', description: 'Failed to toggle status', variant: 'error' })
    }
  }

  const kpis = meta?.statistics
    ? [
        { ...defaultKpis[0], value: String(meta.statistics.total || meta.total || 0) },
        { ...defaultKpis[1], value: String(meta.statistics.active || 0) },
        { ...defaultKpis[2], value: String(meta.statistics.inactive || 0) }
      ]
    : defaultKpis

  function handleOpenSheet (org) {
    setEditOrg(org || null)
    setSheetKey(k => k + 1)
    setSheetOpen(true)
  }

  if (isFirstLoad) {
    return (
      <AppLayout breadcrumbs={['Configuration', 'Business Management']}>
        <PageSkeleton />
      </AppLayout>
    )
  }

  if (error) {
    return (
      <AppLayout breadcrumbs={['Configuration', 'Business Management']}>
        <div className='bg-error-light border border-error/20 rounded-xl px-5 py-4 text-[13px] text-error'>
          Failed to load organizations. Please try again later.
        </div>
      </AppLayout>
    )
  }

  if (!isLoading && !isValidating && apiData.length === 0 && !search && !typeFilter && !statusFilter) {
    return (
      <AppLayout breadcrumbs={['Configuration', 'Business Management']}>
        <div>
          <EmptyState
            title='No organizations found'
            description='Get started by creating your first business organization.'
            action={
              <Button variant='action' onClick={() => handleOpenSheet(null)}>
                Add Organization
              </Button>
            }
          />
          <OrgFormSheet
            key={sheetKey}
            open={sheetOpen}
            onClose={() => setSheetOpen(false)}
            org={editOrg}
            onSave={() => { setPage(null); refresh() }}
            showToast={showToast}
          />
        </div>
        <Toast toast={toast} onDismiss={dismissToast} />
      </AppLayout>
    )
  }

  const hasFilters = !!(debouncedSearch || statusFilter)
  const showFilteredEmpty = !isLoading && !isValidating && apiData.length === 0 && hasFilters

  return (
    <AppLayout breadcrumbs={['Configuration', 'Business Management']}>
      <Toast toast={toast} onDismiss={dismissToast} />
      <ConfirmDialog
        open={!!toggleConfirm}
        title={toggleConfirm?.status === 'active' ? 'Deactivate Organization' : 'Activate Organization'}
        message={`Are you sure you want to ${toggleConfirm?.status === 'active' ? 'deactivate' : 'activate'} "${toggleConfirm?.name}"? ${toggleConfirm?.status === 'active' ? 'This will make the organization inactive.' : 'This will make the organization active again.'}`}
        confirmLabel={toggleConfirm?.status === 'active' ? 'Deactivate' : 'Activate'}
        variant={toggleConfirm?.status === 'active' ? 'danger' : undefined}
        onConfirm={handleToggleStatus}
        onCancel={() => setToggleConfirm(null)}
      />
      <div className="max-w-[1400px]">
        <PageHeader title="Business Organizations" subtitle="Manage business entities and corporate structures">
          <Button variant="action" icon={<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" /></svg>} onClick={() => handleOpenSheet(null)}>
            Add Organization
          </Button>
        </PageHeader>

        <OrgFormSheet
          key={sheetKey}
          open={sheetOpen}
          onClose={() => setSheetOpen(false)}
          org={editOrg}
          onSave={() => { setPage(null); refresh() }}
          showToast={showToast}
        />

        <KPIStrip items={kpis} />

        <div className="flex items-center gap-3 mb-5">
          <div className="flex items-center gap-2 bg-surface-base border border-neutral-200 rounded-lg px-3 py-2 flex-1 max-w-[300px] focus-within:border-action transition-colors">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-neutral-400 flex-shrink-0"><circle cx="11" cy="11" r="8" /><path d="M21 21l-4.35-4.35" /></svg>
            <input
              type="text"
              placeholder="Search organizations..."
              value={search}
              onChange={(e) => { setSearch(e.target.value || null); setPage(null) }}
              className="border-none outline-none bg-transparent text-[13px] text-neutral-800 placeholder-neutral-400 w-full"
              aria-label="Search organizations"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => { setStatusFilter(e.target.value || null); setPage(null) }}
            className="bg-surface-base border border-neutral-200 rounded-lg px-3 py-2 text-[13px] text-neutral-700 outline-none focus:border-action cursor-pointer"
            aria-label="Filter by status"
          >
            <option value="">All Statuses</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
          <select
            value={sortBy}
            onChange={(e) => { setSortBy(e.target.value || null); setPage(null) }}
            className="bg-surface-base border border-neutral-200 rounded-lg px-3 py-2 text-[13px] text-neutral-700 outline-none focus:border-action cursor-pointer"
            aria-label="Sort by"
          >
            <option value="-created_at">Newest first</option>
            <option value="created_at">Oldest first</option>
            <option value="name">Name A-Z</option>
            <option value="-name">Name Z-A</option>
            <option value="merchants_count">Merchants: Low to High</option>
            <option value="-merchants_count">Merchants: High to Low</option>
          </select>
          <div className="ml-auto flex items-center gap-1 bg-neutral-100 rounded-lg p-[3px]">
            <button
              onClick={() => setView('cards')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-[13px] font-medium transition-all cursor-pointer ${view === 'cards' ? 'bg-surface-base text-neutral-800 shadow-sm' : 'text-neutral-500 hover:text-neutral-700'}`}
            >
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><rect x="3" y="3" width="7" height="7" /><rect x="14" y="3" width="7" height="7" /><rect x="3" y="14" width="7" height="7" /><rect x="14" y="14" width="7" height="7" /></svg>
              Cards
            </button>
            <button
              onClick={() => setView('list')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-[13px] font-medium transition-all cursor-pointer ${view === 'list' ? 'bg-surface-base text-neutral-800 shadow-sm' : 'text-neutral-500 hover:text-neutral-700'}`}
            >
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><line x1="8" y1="6" x2="21" y2="6" /><line x1="8" y1="12" x2="21" y2="12" /><line x1="8" y1="18" x2="21" y2="18" /><line x1="3" y1="6" x2="3.01" y2="6" /><line x1="3" y1="12" x2="3.01" y2="12" /><line x1="3" y1="18" x2="3.01" y2="18" /></svg>
              List
            </button>
          </div>
        </div>

        {showFilteredEmpty ? (
          <div className='flex flex-col items-center justify-center py-16 text-center'>
            <svg width='48' height='48' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='1.2' className='text-neutral-300 mb-4'><circle cx='11' cy='11' r='8' /><path d='M21 21l-4.35-4.35' /><line x1='8' y1='11' x2='14' y2='11' /></svg>
            <h3 className='text-[15px] font-semibold text-neutral-700 mb-1'>No organizations found</h3>
            <p className='text-[13px] text-neutral-500 mb-4 max-w-[300px]'>
              {debouncedSearch ? `No results for "${debouncedSearch}"` : `No ${statusFilter} organizations`}. Try adjusting your search or filters.
            </p>
            <button
              onClick={() => { setSearch(null); setStatusFilter(null); setPage(null) }}
              className='px-4 py-2 text-[13px] font-medium text-action border border-action/30 rounded-lg bg-action-light hover:bg-action/15 cursor-pointer'
            >
              Clear filters
            </button>
          </div>
        ) : view === 'list' ? (
          <DataTable
            columns={[
              {
                header: 'Organization',
                render: (org) => (
                  <div className='flex items-center gap-2.5'>
                    {org.logo_url ? (
                      <img src={org.logo_url} alt={org.name} className='w-8 h-8 rounded-lg object-cover flex-shrink-0 border border-neutral-200' />
                    ) : (
                      <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${orgIconColors[0].bg} ${orgIconColors[0].text}`}>
                        <svg width='14' height='14' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='1.8'><rect x='2' y='7' width='20' height='14' rx='2' /><path d='M16 21V5a2 2 0 00-2-2h-4a2 2 0 00-2 2v16' /></svg>
                      </div>
                    )}
                    <div>
                      <div className='font-semibold text-[13px] text-neutral-900'>{org.name}</div>
                      {org.code && <div className='text-[11px] text-neutral-400 font-mono'>{org.code}</div>}
                    </div>
                  </div>
                )
              },
              {
                header: 'Description',
                render: (org) => (
                  <span className='text-[12px] text-neutral-500 line-clamp-1'>{org.description || '—'}</span>
                )
              },
              {
                header: 'Merchants',
                render: (org) => (
                  <span className='text-[13px] font-semibold text-neutral-800'>{org.merchants_count ?? 0}</span>
                )
              },
              {
                header: 'Created By',
                render: (org) => org.created_by || '—'
              },
              {
                header: 'Status',
                render: (org) => <StatusBadge status={org.status} />
              },
              {
                header: 'Actions',
                width: '160px',
                render: (org) => (
                  <div className='flex items-center gap-1.5' onClick={(e) => e.stopPropagation()}>
                    <button
                      onClick={() => requestToggleStatus(org)}
                      className={`px-2 py-1 text-[11px] font-medium border rounded-md cursor-pointer ${org.status === 'active' ? 'text-error border-error/30 bg-error-light hover:bg-error/15' : 'text-success border-success/30 bg-success-light hover:bg-success/15'}`}
                    >
                      {org.status === 'active' ? 'Deactivate' : 'Activate'}
                    </button>
                    <button onClick={() => handleOpenSheet(org)} className='px-2 py-1 text-[11px] font-medium text-neutral-600 border border-neutral-200 rounded-md bg-surface-base hover:bg-neutral-50 cursor-pointer'>Edit</button>
                  </div>
                )
              }
            ]}
            rows={apiData}
            validating={isValidating}
            onRowClick={(org) => router.push(`/business/${org.uuid}`)}
          />
        ) : (
          <div className="grid grid-cols-3 gap-5 max-lg:grid-cols-2 max-sm:grid-cols-1">
            {apiData.map((org, i) => (
              <OrgCard
                key={org.uuid || org.id}
                org={org}
                index={i}
                onEdit={(o) => handleOpenSheet(o)}
                onToggleStatus={requestToggleStatus}
                onView={(o) => router.push(`/business/${o.uuid}`)}
              />
            ))}
          </div>
        )}

        {(meta?.total ?? apiData.length) > 0 && (
          <div className="flex items-center justify-between mt-7 pt-5 border-t border-neutral-200">
            <div className="text-[13px] text-neutral-500" aria-live="polite">
              Showing <strong className="text-neutral-800">{meta?.from ?? 1}–{meta?.to ?? apiData.length}</strong> of <strong className="text-neutral-800">{meta?.total ?? apiData.length}</strong> organizations
            </div>
            <Pagination page={meta?.current_page || page} totalPages={meta?.last_page || 1} total={meta?.total || 0} perPage={meta?.per_page || 9} onPageChange={(p) => setPage(p)} />
          </div>
        )}
      </div>
    </AppLayout>
  )
}

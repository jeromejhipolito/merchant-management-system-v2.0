'use client'

import { useState, useMemo, useRef } from 'react'
import { useQueryState, parseAsString, parseAsInteger } from 'nuqs'
import AppLayout from '@/components/layout/AppLayout'
import PageHeader from '@/components/ui/PageHeader'
import Button from '@/components/ui/Button'
import Sheet from '@/components/ui/Sheet'
import Modal from '@/components/ui/Modal'
import Toggle from '@/components/ui/Toggle'
import FormField from '@/components/ui/FormField'
import { TextInput, Textarea, Select } from '@/components/ui/Input'
import EmptyState from '@/components/ui/EmptyState'
import Toast from '@/components/ui/Toast'
import Pagination from '@/components/ui/Pagination'
import useList from '@/hooks/useList'
import useDebouncedValue from '@/hooks/useDebouncedValue'
import useToast from '@/hooks/useToast'
import api from '@/lib/api'
import { ENDPOINTS } from '@/lib/endpoints'
import useAuthStore from '@/stores/authStore'
import usePermissionGuard from '@/hooks/usePermissionGuard'

function LOBFormSheet ({ open, onClose, item, onSave, showToast }) {
  const [isSaving, setIsSaving] = useState(false)
  const [iconFile, setIconFile] = useState(null)
  const [iconPreview, setIconPreview] = useState(item?.icon_url || '')
  const [fieldErrors, setFieldErrors] = useState({})
  const fileInputRef = useRef(null)
  const isEdit = !!item

  const allowedMimeTypes = ['image/jpeg', 'image/png', 'image/svg+xml', 'image/webp']

  function handleIconSelect (e) {
    const file = e.target.files?.[0]
    if (!file) return
    if (!allowedMimeTypes.includes(file.type)) {
      setFieldErrors((prev) => ({ ...prev, icon: 'Only JPEG, PNG, SVG, and WebP images are allowed.' }))
      if (fileInputRef.current) fileInputRef.current.value = ''
      return
    }
    setFieldErrors((prev) => ({ ...prev, icon: undefined }))
    setIconFile(file)
    setIconPreview(URL.createObjectURL(file))
  }

  function handleRemoveIcon () {
    setIconFile(null)
    setIconPreview('')
    if (fileInputRef.current) fileInputRef.current.value = ''
  }

  function handleDrop (e) {
    e.preventDefault()
    e.stopPropagation()
    const file = e.dataTransfer?.files?.[0]
    if (!file) return
    if (!allowedMimeTypes.includes(file.type)) {
      setFieldErrors((prev) => ({ ...prev, icon: 'Only JPEG, PNG, SVG, and WebP images are allowed.' }))
      return
    }
    setFieldErrors((prev) => ({ ...prev, icon: undefined }))
    setIconFile(file)
    setIconPreview(URL.createObjectURL(file))
  }

  function handleDragOver (e) {
    e.preventDefault()
    e.stopPropagation()
  }

  function handleNameBlur (e) {
    const value = e.target.value?.trim()
    if (!value) {
      setFieldErrors((prev) => ({ ...prev, name: 'Category name is required.' }))
    }
  }

  async function handleSubmit (e) {
    e.preventDefault()
    const formData = new FormData(e.target)
    if (iconFile) {
      formData.append('icon', iconFile)
    }
    formData.delete('icon_color')
    setFieldErrors({})
    setIsSaving(true)
    try {
      if (isEdit) {
        await api.post(ENDPOINTS.lob.detail(item.id), formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
          params: { _method: 'PUT' }
        })
      } else {
        await api.post(ENDPOINTS.lob.list, formData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        })
      }
      showToast?.({ title: isEdit ? 'Category updated' : 'Category created', variant: 'success' })
      onSave?.()
      onClose?.()
    } catch (err) {
      const errors = err?.errors || err?.response?.data?.errors
      if (errors && typeof errors === 'object') {
        const mapped = {}
        for (const [field, messages] of Object.entries(errors)) {
          mapped[field] = Array.isArray(messages) ? messages[0] : messages
        }
        setFieldErrors(mapped)
      } else {
        const msg = err?.message || err?.response?.data?.message || (isEdit ? 'Failed to update category' : 'Failed to create category')
        showToast?.({ title: msg, description: 'Please try again.', variant: 'error' })
      }
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <Sheet
      open={open}
      onClose={onClose}
      title={isEdit ? 'Edit Category' : 'Add Category'}
      description={isEdit ? `Editing: ${item?.name}` : 'Create a new business category'}
      footer={
        <>
          <Button variant='outline' type='button' onClick={onClose}>Cancel</Button>
          <Button type='submit' form='lob-form' disabled={isSaving}>
            {isSaving ? 'Saving...' : isEdit ? 'Save Changes' : 'Create'}
          </Button>
        </>
      }
    >
      <form id='lob-form' key={item?.id ?? 'new'} onSubmit={handleSubmit} className='space-y-4'>
        <FormField label='Icon' error={fieldErrors.icon}>
          <input
            ref={fileInputRef}
            type='file'
            accept='image/jpeg,image/png,image/svg+xml,image/webp'
            onChange={handleIconSelect}
            className='hidden'
            data-testid='icon-file-input'
          />
          {iconPreview ? (
            <div className='flex items-center gap-3'>
              <div className='w-16 h-16 rounded-xl border border-neutral-200 overflow-hidden flex-shrink-0'>
                <img src={iconPreview} alt='Icon preview' className='w-full h-full object-cover' />
              </div>
              <div className='flex flex-col gap-1.5'>
                <button
                  type='button'
                  onClick={() => fileInputRef.current?.click()}
                  className='text-[12px] text-action font-medium hover:underline cursor-pointer'
                >
                  Change icon
                </button>
                <button
                  type='button'
                  onClick={handleRemoveIcon}
                  className='text-[12px] text-error font-medium hover:underline cursor-pointer'
                >
                  Remove
                </button>
              </div>
            </div>
          ) : (
            <div
              onClick={() => fileInputRef.current?.click()}
              onDrop={handleDrop}
              onDragOver={handleDragOver}
              className='border-2 border-dashed border-neutral-300 rounded-lg min-h-[100px] flex flex-col items-center justify-center gap-2 cursor-pointer transition-all p-4 hover:border-action hover:bg-action-light group'
              role='button'
              tabIndex={0}
              onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); fileInputRef.current?.click() } }}
              aria-label='Upload icon'
            >
              <div className='text-neutral-400 group-hover:text-action'>
                <svg width='24' height='24' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='1.5'>
                  <polyline points='16 16 12 12 8 16' />
                  <line x1='12' y1='12' x2='12' y2='21' />
                  <path d='M20.39 18.39A5 5 0 0 0 18 9h-1.26A8 8 0 1 0 3 16.3' />
                </svg>
              </div>
              <div className='text-[12px] text-neutral-500 text-center'>
                Drop image here or <span className='text-action font-semibold'>browse files</span>
              </div>
              <div className='text-[11px] text-neutral-400 text-center'>JPEG, PNG, SVG, WebP (max 2MB)</div>
            </div>
          )}
        </FormField>
        <FormField label='Category Name' required error={fieldErrors.name}>
          <TextInput name='name' defaultValue={item?.name} placeholder='e.g. Food & Beverage' required onBlur={handleNameBlur} onChange={() => setFieldErrors((prev) => ({ ...prev, name: undefined }))} />
        </FormField>
        <FormField label='Description' error={fieldErrors.description}>
          <Textarea name='description' defaultValue={item?.description} placeholder='Brief description of this category' rows={3} onChange={() => setFieldErrors((prev) => ({ ...prev, description: undefined }))} />
        </FormField>
        <FormField label='Remarks' error={fieldErrors.remarks}>
          <Textarea name='remarks' defaultValue={item?.remarks} placeholder='Internal notes' rows={2} onChange={() => setFieldErrors((prev) => ({ ...prev, remarks: undefined }))} />
        </FormField>
        <FormField label='Status' error={fieldErrors.status}>
          <Select name='status' defaultValue={item?.status?.toLowerCase() ?? 'active'}>
            <option value='active'>Active</option>
            <option value='inactive'>Inactive</option>
          </Select>
        </FormField>
      </form>
    </Sheet>
  )
}

function FilterFormSheet ({ open, onClose, filter, lobId, onSave, showToast }) {
  const [isSaving, setIsSaving] = useState(false)
  const [fieldErrors, setFieldErrors] = useState({})
  const isEdit = !!filter

  function handleFilterNameBlur (e) {
    const value = e.target.value?.trim()
    if (!value) {
      setFieldErrors((prev) => ({ ...prev, name: 'Filter name is required.' }))
    }
  }

  async function handleSubmit (e) {
    e.preventDefault()
    const formData = new FormData(e.target)
    const data = Object.fromEntries(formData.entries())
    data.line_of_business_id = lobId
    setFieldErrors({})
    setIsSaving(true)
    try {
      if (isEdit) {
        await api.put(ENDPOINTS.filters.detail(filter.id), data)
      } else {
        await api.post(ENDPOINTS.filters.list, data)
      }
      showToast?.({ title: isEdit ? 'Filter updated' : 'Filter created', variant: 'success' })
      onSave?.()
      onClose?.()
    } catch (err) {
      const errors = err?.errors || err?.response?.data?.errors
      if (errors && typeof errors === 'object') {
        const mapped = {}
        for (const [field, messages] of Object.entries(errors)) {
          mapped[field] = Array.isArray(messages) ? messages[0] : messages
        }
        setFieldErrors(mapped)
      } else {
        const msg = err?.message || err?.response?.data?.message || (isEdit ? 'Failed to update filter' : 'Failed to create filter')
        showToast?.({ title: msg, description: 'Please try again.', variant: 'error' })
      }
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <Sheet
      open={open}
      onClose={onClose}
      title={isEdit ? 'Edit Filter' : 'Add Filter'}
      description={isEdit ? `Editing: ${filter?.name}` : 'Create a new filter for this category'}
      footer={
        <>
          <Button variant='outline' type='button' onClick={onClose}>Cancel</Button>
          <Button type='submit' form='filter-form' disabled={isSaving}>
            {isSaving ? 'Saving...' : isEdit ? 'Save Changes' : 'Create'}
          </Button>
        </>
      }
    >
      <form id='filter-form' onSubmit={handleSubmit} className='space-y-4'>
        <FormField label='Filter Name' required error={fieldErrors.name}>
          <TextInput name='name' defaultValue={filter?.name} placeholder='e.g. Price Range' required onBlur={handleFilterNameBlur} onChange={() => setFieldErrors((prev) => ({ ...prev, name: undefined }))} />
        </FormField>
        <FormField label='Description' error={fieldErrors.description}>
          <Textarea name='description' defaultValue={filter?.description} placeholder='Brief description of this filter' rows={3} onChange={() => setFieldErrors((prev) => ({ ...prev, description: undefined }))} />
        </FormField>
        <FormField label='Remarks' error={fieldErrors.remarks}>
          <Textarea name='remarks' defaultValue={filter?.remarks} placeholder='Internal notes' rows={2} onChange={() => setFieldErrors((prev) => ({ ...prev, remarks: undefined }))} />
        </FormField>
        <FormField label='Status' error={fieldErrors.status}>
          <Select name='status' defaultValue={filter?.status?.toLowerCase() ?? 'active'} onChange={() => setFieldErrors((prev) => ({ ...prev, status: undefined }))}>
            <option value='active'>Active</option>
            <option value='inactive'>Inactive</option>
          </Select>
        </FormField>
      </form>
    </Sheet>
  )
}

export default function LineOfBusinessPage () {
  usePermissionGuard('lineOfBusiness.viewAny')
  const [activeCategory, setActiveCategory] = useQueryState('cat', parseAsString.withDefault(''))
  const [search, setSearch] = useQueryState('q', parseAsString.withDefault(''))
  const [statusFilter, setStatusFilter] = useQueryState('status', parseAsString.withDefault(''))
  const [page, setPage] = useQueryState('page', parseAsInteger.withDefault(1))
  const [filterPage, setFilterPage] = useQueryState('fp', parseAsInteger.withDefault(1))
  const [showAllFilters, setShowAllFilters] = useState(false)
  const [sheetOpen, setSheetOpen] = useState(false)
  const [editItem, setEditItem] = useState(null)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [isDeleting, setIsDeleting] = useState(false)
  const [filterSheetOpen, setFilterSheetOpen] = useState(false)
  const [editFilter, setEditFilter] = useState(null)
  const [filterDeleteTarget, setFilterDeleteTarget] = useState(null)
  const [isDeletingFilter, setIsDeletingFilter] = useState(false)
  const { toast, showToast, dismissToast } = useToast()
  const permissions = useAuthStore((s) => s.permissions)
  const canWrite = permissions.includes('lineOfBusiness.update') || permissions.includes('lineOfBusiness.create')
  const canDelete = permissions.includes('lineOfBusiness.delete')
  const canWriteFilter = permissions.includes('generalFilters.update') || permissions.includes('generalFilters.create')
  const canDeleteFilter = permissions.includes('generalFilters.delete')

  const debouncedSearch = useDebouncedValue(search, 300)

  const { data: apiData, meta, isLoading, refresh } = useList(ENDPOINTS.lob.list, {
    params: {
      'filter[q]': debouncedSearch || undefined,
      'filter[status]': statusFilter || undefined,
      page: page > 1 ? page : undefined
    }
  })

  const hasFilters = !!(debouncedSearch || statusFilter)
  const { data: allData, meta: allMeta, refresh: refreshAll } = useList(ENDPOINTS.lob.list, {
    params: { per_page: 999 }
  })

  const statsData = allData.length > 0 ? allData : apiData
  const statsMeta = allMeta ?? meta

  const active = apiData.find((c) => String(c.id) === activeCategory) ?? apiData[0] ?? null

  const { data: lobFiltersData, meta: filterMeta, isLoading: filtersLoading, refresh: filterRefresh } = useList(ENDPOINTS.filters.list, {
    params: {
      'filter[line_of_business_id]': active?.id || undefined,
      per_page: 100,
      page: filterPage > 1 ? filterPage : undefined
    },
    enabled: !!active
  })

  const totalCategories = statsMeta?.total ?? statsData.length
  const { activeCount, inactiveCount } = useMemo(() => ({
    activeCount: statsData.filter((c) => c.status?.toLowerCase() === 'active').length,
    inactiveCount: statsData.filter((c) => c.status?.toLowerCase() !== 'active').length
  }), [statsData])

  const kpiItems = [
    { label: 'Total Categories', value: totalCategories, meta: 'Main business lines' },
    { label: 'Active', value: activeCount, meta: 'Currently enabled' },
    { label: 'Inactive', value: inactiveCount, meta: 'Currently disabled', warn: inactiveCount > 0 }
  ]

  async function handleToggleStatus (cat) {
    const newStatus = (cat.status?.toLowerCase() === 'active') ? 'inactive' : 'active'
    try {
      await api.put(ENDPOINTS.lob.detail(cat.id), {
        name: cat.name,
        description: cat.description ?? '',
        remarks: cat.remarks ?? '',
        status: newStatus
      })
      refresh()
      refreshAll()
      showToast({ title: `${cat.name} ${newStatus === 'active' ? 'enabled' : 'disabled'}`, variant: 'success' })
    } catch {
      showToast({ title: 'Failed to update status', description: 'Please try again.', variant: 'error' })
    }
  }

  async function handleDelete () {
    if (!deleteTarget) return
    setIsDeleting(true)
    try {
      await api.delete(ENDPOINTS.lob.detail(deleteTarget.id))
      showToast({ title: `${deleteTarget.name} deleted`, variant: 'success' })
      refresh()
      refreshAll()
      setDeleteTarget(null)
      if (String(activeCategory) === String(deleteTarget.id)) {
        setActiveCategory(null)
        setFilterPage(null)
      }
    } catch {
      showToast({ title: 'Failed to delete category', description: 'Please try again.', variant: 'error' })
    } finally {
      setIsDeleting(false)
    }
  }

  async function handleFilterToggle (filter) {
    const newStatus = (filter.status?.toLowerCase() === 'active') ? 'inactive' : 'active'
    try {
      await api.put(ENDPOINTS.filters.detail(filter.id), {
        name: filter.name,
        line_of_business_id: filter.line_of_business_id,
        description: filter.description ?? '',
        remarks: filter.remarks ?? '',
        status: newStatus
      })
      filterRefresh()
      showToast({ title: `${filter.name} ${newStatus === 'active' ? 'enabled' : 'disabled'}`, variant: 'success' })
    } catch {
      showToast({ title: 'Failed to update filter status', description: 'Please try again.', variant: 'error' })
    }
  }

  async function handleFilterDelete () {
    if (!filterDeleteTarget) return
    setIsDeletingFilter(true)
    try {
      await api.delete(ENDPOINTS.filters.detail(filterDeleteTarget.id))
      showToast({ title: `${filterDeleteTarget.name} deleted`, variant: 'success' })
      filterRefresh()
      setFilterDeleteTarget(null)
    } catch {
      showToast({ title: 'Failed to delete filter', description: 'Please try again.', variant: 'error' })
    } finally {
      setIsDeletingFilter(false)
    }
  }

  return (
    <AppLayout breadcrumbs={['Configuration', 'Line of Business']}>
      <div className='max-w-[1400px]'>
        <PageHeader title='Line of Business' subtitle='Configure business categories and classifications'>
          {canWrite && (
            <Button variant='action' icon={<svg width='14' height='14' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2.5'><line x1='12' y1='5' x2='12' y2='19' /><line x1='5' y1='12' x2='19' y2='12' /></svg>} onClick={() => { setEditItem(null); setSheetOpen(true) }}>
              Add Category
            </Button>
          )}
        </PageHeader>

        <div className='grid grid-cols-1 sm:grid-cols-3 gap-4 mb-7'>
          {isLoading ? (
            [1, 2, 3].map((i) => (
              <div key={i} className='bg-surface-base border border-neutral-200 rounded-xl p-5 shadow-sm animate-pulse'>
                <div className='h-3 bg-neutral-200 rounded w-1/2 mb-3' />
                <div className='h-6 bg-neutral-200 rounded w-1/4 mb-2' />
                <div className='h-2.5 bg-neutral-100 rounded w-2/3' />
              </div>
            ))
          ) : (
            kpiItems.map((item) => (
              <div key={item.label} className='bg-surface-base border border-neutral-200 rounded-xl p-5 shadow-sm'>
                <div className='text-[12px] font-medium text-neutral-500 uppercase tracking-wide mb-1.5'>{item.label}</div>
                <div className={`font-display text-[26px] font-bold leading-none ${item.warn ? 'text-warning' : 'text-neutral-900'}`}>{item.value}</div>
                <div className={`text-[12px] mt-1.5 ${item.warn ? 'text-warning' : 'text-neutral-400'}`}>{item.meta}</div>
              </div>
            ))
          )}
        </div>

        {isLoading ? (
          <div className='space-y-3'>
            {[1, 2, 3].map((i) => (
              <div key={i} className='bg-surface-base border border-neutral-200 rounded-xl p-5 animate-pulse'>
                <div className='flex items-center gap-3'>
                  <div className='w-[38px] h-[38px] rounded-[10px] bg-neutral-200' />
                  <div className='flex-1 space-y-2'>
                    <div className='h-3 bg-neutral-200 rounded w-1/3' />
                    <div className='h-2 bg-neutral-100 rounded w-1/2' />
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : apiData.length === 0 ? (
          <div className='bg-surface-base border border-neutral-200 rounded-xl shadow-sm'>
            <EmptyState
              title='No categories found'
              description={search ? 'Try adjusting your search terms.' : 'Create your first business category to get started.'}
              action={!search && canWrite && (
                <Button variant='action' onClick={() => { setEditItem(null); setSheetOpen(true) }}>
                  Add Category
                </Button>
              )}
            />
          </div>
        ) : (
          <div className='grid gap-5 grid-cols-1 lg:grid-cols-[1fr_380px]'>
            <div className='bg-surface-base border border-neutral-200 rounded-xl shadow-sm overflow-hidden'>
              <div className='flex items-center justify-between px-5 py-4 border-b border-neutral-100'>
                <div className='font-display text-[14px] font-semibold text-neutral-900'>Business Categories</div>
                <div className='flex items-center gap-2'>
                  <select
                    value={statusFilter}
                    onChange={(e) => { setStatusFilter(e.target.value || null); setPage(null) }}
                    className='text-[12px] text-neutral-600 border border-neutral-200 rounded-lg bg-neutral-50 px-2 py-1.5 outline-none cursor-pointer'
                  >
                    <option value=''>All Status</option>
                    <option value='active'>Active</option>
                    <option value='inactive'>Inactive</option>
                    <option value='deleted'>Deleted</option>
                  </select>
                  <div className='flex items-center gap-2 bg-neutral-50 border border-neutral-200 rounded-lg px-2.5 py-1.5 w-[200px]'>
                    <svg width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2' className='text-neutral-400'><circle cx='11' cy='11' r='8' /><path d='M21 21l-4.35-4.35' /></svg>
                    <input
                      type='text'
                      placeholder='Search categories...'
                      value={search}
                      onChange={(e) => { setSearch(e.target.value || null); setPage(null) }}
                      className='border-none outline-none bg-transparent text-[12px] text-neutral-800 placeholder-neutral-400 w-full'
                    />
                  </div>
                </div>
              </div>

              {apiData.map((cat) => {
                const catId = cat.id
                const isEnabled = cat.status?.toLowerCase() === 'active'
                const isSelected = active?.id === catId
                return (
                  <div key={catId} role='row' className={`border-b border-neutral-100 last:border-b-0 transition-colors ${isSelected ? 'bg-action-light' : 'hover:bg-neutral-50'}`}>
                    <div
                      className='flex items-center gap-3.5 px-5 py-3.5 cursor-pointer'
                      role='button'
                      tabIndex={0}
                      onClick={() => { setActiveCategory(String(catId)); setFilterPage(null) }}
                      onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setActiveCategory(String(catId)); setFilterPage(null) } }}
                    >
                      <div className='w-[38px] h-[38px] rounded-[10px] flex items-center justify-center flex-shrink-0 overflow-hidden bg-brand-50'>
                        {cat.icon_url ? (
                          <img src={cat.icon_url} alt={cat.name} className='w-full h-full object-cover' />
                        ) : (
                          <span className='text-sm font-bold text-brand-700'>{(cat.name ?? '?')[0].toUpperCase()}</span>
                        )}
                      </div>
                      <div className='flex-1 min-w-0'>
                        <div className='text-[13px] font-semibold text-neutral-900'>{cat.name}</div>
                        <div className='text-[11px] text-neutral-400 truncate max-w-[260px]'>{cat.description}</div>
                      </div>
                      <div className='flex items-center gap-3 flex-shrink-0'>
                        <span className='text-[13px] text-neutral-500 whitespace-nowrap'>
                          <span className='font-bold text-neutral-800'>{cat.merchants_count ?? 0}</span> merchants
                        </span>
                        {canWrite && (
                          <Toggle enabled={isEnabled} onToggle={(e) => { e?.stopPropagation?.(); handleToggleStatus(cat) }} />
                        )}
                        {canWrite && (
                          <button
                            className='w-7 h-7 rounded-md border border-neutral-200 flex items-center justify-center cursor-pointer text-neutral-500 hover:bg-neutral-100 hover:text-neutral-700 transition-colors'
                            onClick={(e) => { e.stopPropagation(); setEditItem(cat); setSheetOpen(true) }}
                            aria-label='Edit category'
                          >
                            <svg width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2'><path d='M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7' /><path d='M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z' /></svg>
                          </button>
                        )}
                        {canDelete && (
                          <button
                            className='w-7 h-7 rounded-md border border-neutral-200 flex items-center justify-center cursor-pointer text-neutral-500 hover:bg-error-light hover:border-error hover:text-error transition-colors'
                            onClick={(e) => { e.stopPropagation(); setDeleteTarget(cat) }}
                            aria-label='Delete category'
                          >
                            <svg width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2'><polyline points='3 6 5 6 21 6' /><path d='M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6' /><path d='M10 11v6' /><path d='M14 11v6' /></svg>
                          </button>
                        )}
                      </div>
                    </div>
                    {isSelected && lobFiltersData.length > 0 && (
                      <div className='pb-2'>
                        {(showAllFilters ? lobFiltersData : lobFiltersData.slice(0, 10)).map((filter) => {
                          const filterActive = filter.status?.toLowerCase() === 'active'
                          return (
                            <div key={filter.id} className='flex items-center gap-2.5 py-2.5 pl-14 pr-5'>
                              <div className={`w-2 h-2 rounded-full flex-shrink-0 ${filterActive ? 'bg-success' : 'bg-neutral-300'}`} />
                              <span className='text-[12.5px] text-neutral-700 flex-1'>{filter.name}</span>
                              <span className='text-[11px] text-neutral-400'>{filter.merchants_count ?? 0} merchants</span>
                            </div>
                          )
                        })}
                        {lobFiltersData.length > 10 && (
                          <button
                            type='button'
                            onClick={() => setShowAllFilters(!showAllFilters)}
                            className='ml-14 mt-1 text-[12px] font-semibold text-brand-600 hover:text-brand-700 bg-transparent border-0 cursor-pointer p-0 transition-colors'
                          >
                            {showAllFilters ? 'Show less' : `See more (${lobFiltersData.length - 10} more)`}
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                )
              })}

              {meta && meta.last_page > 1 && (
                <div className='px-5 py-3'>
                  <Pagination
                    page={page}
                    totalPages={meta.last_page}
                    total={meta.total}
                    perPage={meta.per_page}
                    onPageChange={setPage}
                  />
                </div>
              )}
            </div>

            {active && (
              <div className='bg-surface-base border border-neutral-200 rounded-xl shadow-sm overflow-hidden lg:sticky lg:top-20 lg:self-start'>
                <div className='p-5 bg-gradient-to-br from-brand-800 to-brand-950'>
                  <div className='w-[52px] h-[52px] rounded-[14px] bg-white/15 flex items-center justify-center text-[20px] font-bold text-white mb-3 overflow-hidden'>
                    {active.icon_url ? (
                      <img src={active.icon_url} alt={active.name} className='w-full h-full object-cover' />
                    ) : (
                      (active.name ?? '?')[0].toUpperCase()
                    )}
                  </div>
                  <div className='font-display text-[16px] font-semibold text-white'>{active.name}</div>
                  <div className='text-[12px] text-white/60 mt-1 leading-relaxed'>{active.description}</div>
                </div>

                <div className='p-5'>
                  <div className='text-[11px] font-bold text-neutral-400 uppercase tracking-wide mb-2.5'>Details</div>
                  {[
                    { label: 'Status', val: active.status },
                    { label: 'Merchants', val: active.merchants_count ?? 0 },
                    { label: 'Remarks', val: active.remarks || '\u2014' },
                    { label: 'Created', val: active.created_at ? new Date(active.created_at).toLocaleDateString() : '\u2014' },
                    { label: 'Updated', val: active.updated_at ? new Date(active.updated_at).toLocaleDateString() : '\u2014' }
                  ].map((s) => (
                    <div key={s.label} className='flex justify-between items-center py-1.5 border-b border-neutral-50 last:border-b-0'>
                      <span className='text-[12px] text-neutral-500'>{s.label}</span>
                      <span className='text-[13px] font-semibold text-neutral-800'>{s.val}</span>
                    </div>
                  ))}
                </div>

                {(canWrite || canDelete) && (
                  <div className='px-5 py-3.5 border-t border-neutral-100 flex gap-2'>
                    {canWrite && (
                      <button
                        className='flex-1 inline-flex items-center justify-center gap-2 px-4 py-2 text-[13px] font-semibold text-white bg-brand-700 rounded-lg hover:bg-brand-800 transition-colors cursor-pointer'
                        onClick={() => { setEditItem(active); setSheetOpen(true) }}
                        aria-label='Edit category'
                      >
                        <svg width='13' height='13' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2'><path d='M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7' /><path d='M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z' /></svg>
                        Edit Category
                      </button>
                    )}
                    {canDelete && (
                      <button
                        className='w-10 inline-flex items-center justify-center text-neutral-500 border border-neutral-200 rounded-lg hover:bg-error-light hover:border-error hover:text-error transition-colors cursor-pointer'
                        onClick={() => setDeleteTarget(active)}
                        aria-label='Delete category'
                      >
                        <svg width='13' height='13' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2'><polyline points='3 6 5 6 21 6' /><path d='M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6' /></svg>
                      </button>
                    )}
                  </div>
                )}

                <div className='border-t border-neutral-100'>
                  <div className='px-5 py-3.5 flex items-center justify-between'>
                    <div className='text-[13px] font-semibold text-neutral-900'>
                      Filters ({filterMeta?.total ?? lobFiltersData.length})
                    </div>
                    {canWriteFilter && (
                      <button
                        className='text-[12px] font-semibold text-action hover:underline cursor-pointer'
                        onClick={() => { setEditFilter(null); setFilterSheetOpen(true) }}
                      >
                        + Add Filter
                      </button>
                    )}
                  </div>

                  {filtersLoading ? (
                    <div className='px-5 pb-4 space-y-2'>
                      {[1, 2].map((i) => (
                        <div key={i} className='h-9 bg-neutral-100 rounded-lg animate-pulse' />
                      ))}
                    </div>
                  ) : lobFiltersData.length === 0 ? (
                    <div className='px-5 pb-4'>
                      <div className='text-[12px] text-neutral-400 text-center py-4'>
                        No filters yet. Add filters to organize this category.
                      </div>
                    </div>
                  ) : (
                    <>
                      <div className='px-5 pb-2 space-y-1'>
                        {lobFiltersData.map((filter) => {
                          const filterActive = filter.status?.toLowerCase() === 'active'
                          return (
                            <div key={filter.id} className='flex items-center gap-2.5 py-2 px-2 rounded-lg hover:bg-neutral-50 group'>
                              <div className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${filterActive ? 'bg-success' : 'bg-neutral-300'}`} />
                              <span className='text-[12px] text-neutral-700 flex-1 truncate'>{filter.name}</span>
                              <div className='flex items-center gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity'>
                                {canWriteFilter && (
                                  <Toggle
                                    enabled={filterActive}
                                    onToggle={() => handleFilterToggle(filter)}
                                    size='sm'
                                  />
                                )}
                                {canWriteFilter && (
                                  <button
                                    className='w-6 h-6 rounded flex items-center justify-center text-neutral-400 hover:text-neutral-700 cursor-pointer'
                                    onClick={() => { setEditFilter(filter); setFilterSheetOpen(true) }}
                                    aria-label='Edit filter'
                                  >
                                    <svg width='11' height='11' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2'><path d='M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7' /><path d='M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z' /></svg>
                                  </button>
                                )}
                                {canDeleteFilter && (
                                  <button
                                    className='w-6 h-6 rounded flex items-center justify-center text-neutral-400 hover:text-error cursor-pointer'
                                    onClick={() => setFilterDeleteTarget(filter)}
                                    aria-label='Delete filter'
                                  >
                                    <svg width='11' height='11' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2'><polyline points='3 6 5 6 21 6' /><path d='M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6' /></svg>
                                  </button>
                                )}
                              </div>
                            </div>
                          )
                        })}
                      </div>
                      {filterMeta && filterMeta.last_page > 1 && (
                        <div className='px-5 pb-3'>
                          <Pagination
                            page={filterPage}
                            totalPages={filterMeta.last_page}
                            total={filterMeta.total}
                            perPage={filterMeta.per_page}
                            onPageChange={setFilterPage}
                          />
                        </div>
                      )}
                    </>
                  )}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      <LOBFormSheet
        key={editItem?.id ?? 'new'}
        open={sheetOpen}
        onClose={() => setSheetOpen(false)}
        item={editItem}
        onSave={() => { refresh(); refreshAll() }}
        showToast={showToast}
      />

      <FilterFormSheet
        key={editFilter?.id ?? 'new-filter'}
        open={filterSheetOpen}
        onClose={() => setFilterSheetOpen(false)}
        filter={editFilter}
        lobId={active?.id}
        onSave={() => filterRefresh()}
        showToast={showToast}
      />

      <Modal
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        isLoading={isDeleting}
        variant='delete'
        title={`Delete ${deleteTarget?.name}?`}
        message={<span>Are you sure you want to delete <strong>{deleteTarget?.name}</strong>? This will soft-delete the category. It can be restored later.</span>}
      />

      <Modal
        open={!!filterDeleteTarget}
        onClose={() => setFilterDeleteTarget(null)}
        onConfirm={handleFilterDelete}
        isLoading={isDeletingFilter}
        variant='delete'
        title={`Delete ${filterDeleteTarget?.name}?`}
        message={<span>Are you sure you want to delete filter <strong>{filterDeleteTarget?.name}</strong>? This action cannot be undone.</span>}
      />

      <Toast toast={toast} onDismiss={dismissToast} />
    </AppLayout>
  )
}

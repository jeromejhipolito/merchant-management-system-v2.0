'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import { useParams, useRouter } from 'next/navigation'
import AppLayout from '@/components/layout/AppLayout'
import Button from '@/components/ui/Button'
import StatusBadge from '@/components/ui/StatusBadge'
import PageSkeleton from '@/components/ui/PageSkeleton'
import Sheet from '@/components/ui/Sheet'
import FormField from '@/components/ui/FormField'
import Input from '@/components/ui/Input'
import Toast from '@/components/ui/Toast'
import useDetail from '@/hooks/useDetail'
import useToast from '@/hooks/useToast'
import ActivityTimeline from '@/components/ui/ActivityTimeline'
import ImageCropper from '@/components/ui/ImageCropper'
import { ENDPOINTS } from '@/lib/endpoints'
import api from '@/lib/api'

function FieldGroup ({ label, value, mono, full }) {
  return (
    <div className={full ? 'col-span-2' : ''}>
      <div className='text-[11px] font-semibold uppercase tracking-[0.5px] text-neutral-400 mb-1'>{label}</div>
      <div className={`text-[14px] text-neutral-900 ${mono ? 'font-mono text-[13px]' : ''}`}>{value ?? '—'}</div>
    </div>
  )
}

function OrgIcon () {
  return (
    <svg width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='1.8' strokeLinecap='round' strokeLinejoin='round'>
      <rect x='2' y='7' width='20' height='14' rx='2' />
      <path d='M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2' />
      <line x1='12' y1='12' x2='12' y2='16' />
      <line x1='10' y1='14' x2='14' y2='14' />
    </svg>
  )
}

function ConfirmDialog ({ open, onConfirm, onCancel, title, message, confirmLabel, variant, children, disabled }) {
  if (!open) return null
  return (
    <div className='fixed inset-0 z-[60] flex items-center justify-center'>
      <div className='absolute inset-0 bg-black/40' onClick={onCancel} />
      <div className='relative bg-white rounded-xl shadow-xl max-w-[480px] w-full mx-4 p-6'>
        <h3 className='text-[16px] font-semibold text-neutral-900 mb-2'>{title}</h3>
        {message && <p className='text-[13px] text-neutral-600 mb-4'>{message}</p>}
        {children}
        <div className='flex items-center justify-end gap-2 mt-5'>
          <button onClick={onCancel} className='px-4 py-2 text-[13px] font-medium text-neutral-700 border border-neutral-200 rounded-lg hover:bg-neutral-50 cursor-pointer'>Cancel</button>
          <button
            onClick={onConfirm}
            disabled={disabled}
            className={`px-4 py-2 text-[13px] font-medium text-white rounded-lg cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${variant === 'danger' ? 'bg-error hover:bg-error/90' : 'bg-action hover:bg-action/90'}`}
          >
            {confirmLabel || 'Confirm'}
          </button>
        </div>
      </div>
    </div>
  )
}

function OrgEditSheet ({ open, onClose, org, onSave, showToast }) {
  const [isSaving, setIsSaving] = useState(false)
  const [formError, setFormError] = useState(null)
  const [isDirty, setIsDirty] = useState(false)
  const [showDirtyConfirm, setShowDirtyConfirm] = useState(false)
  const [logoFile, setLogoFile] = useState(null)
  const [logoPreview, setLogoPreview] = useState(null)
  const [cropSrc, setCropSrc] = useState(null)
  const [cropFileName, setCropFileName] = useState('')
  const logoInputRef = useRef(null)

  useEffect(() => {
    if (open && org) {
      setLogoPreview(org.logo_url || null)
      setLogoFile(null)
    }
  }, [open, org])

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
    if (org) formData.append('_method', 'PUT')
    setIsSaving(true)
    setFormError(null)
    try {
      const response = await api.post(ENDPOINTS.business.detail(org.uuid), formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      })
      const savedName = response?.data?.data?.attributes?.name || formData.get('name') || org.name
      showToast?.({ title: 'Organization updated', description: `${savedName} saved successfully` })
      setIsDirty(false)
      onSave?.()
      onClose?.()
    } catch (err) {
      const apiMessage = err?.response?.data?.message
      const errors = err?.errors || err?.response?.data?.errors
      const msg = errors
        ? Object.values(errors).flat().join('\n')
        : apiMessage || err?.message || 'Something went wrong. Please try again.'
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
        title='Edit Organization'
        description={`Editing: ${org?.name}`}
        footer={
          <>
            <Button variant='outline' type='button' onClick={handleClose}>Cancel</Button>
            <Button type='submit' form='detail-org-form' disabled={isSaving}>
              {isSaving ? 'Saving...' : 'Save Changes'}
            </Button>
          </>
        }
      >
        <form id='detail-org-form' onSubmit={handleSubmit} onChange={handleFieldChange} className='space-y-4'>
          {formError && (
            <div className='text-[13px] text-error bg-error-light border border-error/20 rounded-lg px-3 py-2'>
              {formError.includes?.('\n')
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
            <div className='flex items-center gap-4'>
              {logoPreview ? (
                <div className='relative w-[60px] h-[60px] rounded-lg overflow-hidden border border-neutral-200 flex-shrink-0'>
                  <img src={logoPreview} alt='Logo preview' className='w-full h-full object-cover' />
                  <button
                    type='button'
                    onClick={() => { setLogoPreview(null); setLogoFile(null); setIsDirty(true); if (logoInputRef.current) logoInputRef.current.value = '' }}
                    className='absolute -top-0.5 -right-0.5 w-5 h-5 bg-error text-white rounded-full flex items-center justify-center text-[11px] leading-none shadow cursor-pointer hover:bg-error/80 border-none'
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
              <div className='flex-1'>
                <button
                  type='button'
                  onClick={() => logoInputRef.current?.click()}
                  className='px-3 py-1.5 text-[12px] font-medium text-action border border-action/30 rounded-md bg-action-light hover:bg-action/15 transition-colors cursor-pointer'
                >
                  {logoPreview ? 'Change Logo' : 'Upload Logo'}
                </button>
                <p className='text-[11px] text-neutral-400 mt-1'>Square 1:1 ratio, 300×300px. Max 2MB.</p>
                <input ref={logoInputRef} type='file' accept='image/*' onChange={(e) => { const f = e.target.files?.[0]; if (f) { setCropSrc(URL.createObjectURL(f)); setCropFileName(f.name) } }} className='hidden' />
              </div>
            </div>
            {cropSrc && (
              <ImageCropper
                src={cropSrc}
                fileName={cropFileName}
                aspect={1}
                outputWidth={300}
                outputHeight={300}
                onCropDone={(croppedFile, croppedUrl) => { setLogoFile(croppedFile); setLogoPreview(croppedUrl); setCropSrc(null); setCropFileName(''); setIsDirty(true) }}
                onCancel={() => { setCropSrc(null); setCropFileName(''); if (logoInputRef.current) logoInputRef.current.value = '' }}
              />
            )}
          </FormField>
        </form>
      </Sheet>
    </>
  )
}

function DeleteDialog ({ open, onClose, org, onDeleted, showToast }) {
  const [confirmCode, setConfirmCode] = useState('')
  const [isDeleting, setIsDeleting] = useState(false)
  const [merchants, setMerchants] = useState(null)
  const [fetchingMerchants, setFetchingMerchants] = useState(false)
  const [hasMerchants, setHasMerchants] = useState(null)

  useEffect(() => {
    if (open && org) {
      setFetchingMerchants(true)
      setConfirmCode('')
      setMerchants(null)
      setHasMerchants(null)
      api.get(ENDPOINTS.business.merchants(org.uuid))
        .then(res => {
          const list = res?.data?.data || res?.data || []
          setMerchants(list)
          setHasMerchants(list.length > 0)
        })
        .catch(() => {
          setMerchants([])
          setHasMerchants(false)
        })
        .finally(() => setFetchingMerchants(false))
    }
  }, [open, org])

  async function handleDelete () {
    if (isDeleting) return
    setIsDeleting(true)
    try {
      await api.delete(ENDPOINTS.business.destroy(org.uuid), { data: { code: confirmCode } })
      showToast?.({ title: 'Organization deleted', description: `${org.name} has been permanently deleted.` })
      onDeleted?.()
    } catch (err) {
      const status = err?.status
      if (status === 409) {
        const returnedMerchants = err?.data?.merchants || []
        setMerchants(returnedMerchants)
        setHasMerchants(true)
        showToast?.({ title: 'Cannot delete', description: 'Organization has existing merchants.', variant: 'error' })
      } else if (status === 422) {
        showToast?.({ title: 'Invalid code', description: 'The confirmation code does not match.', variant: 'error' })
      } else {
        showToast?.({ title: 'Error', description: err?.message || 'Failed to delete organization.', variant: 'error' })
      }
    } finally {
      setIsDeleting(false)
    }
  }

  if (!open) return null

  return (
    <div className='fixed inset-0 z-[60] flex items-center justify-center'>
      <div className='absolute inset-0 bg-black/40' onClick={onClose} />
      <div className='relative bg-white rounded-xl shadow-xl max-w-[520px] w-full mx-4 p-6'>
        <h3 className='text-[16px] font-semibold text-neutral-900 mb-2'>Delete Organization</h3>

        {fetchingMerchants ? (
          <div className='py-8 text-center text-[13px] text-neutral-500'>Checking merchants...</div>
        ) : hasMerchants ? (
          <>
            <div className='bg-error-light border border-error/20 rounded-lg px-4 py-3 mb-4'>
              <p className='text-[13px] text-error font-medium mb-1'>Cannot delete this organization</p>
              <p className='text-[12px] text-error/80'>
                This organization has {merchants?.length} merchant(s) that must be removed or deactivated before deletion.
              </p>
            </div>
            <div className='max-h-[200px] overflow-y-auto mb-4'>
              <div className='text-[11px] font-semibold uppercase tracking-[0.5px] text-neutral-400 mb-2'>Merchants under this organization</div>
              <div className='space-y-2'>
                {merchants?.map(m => (
                  <div key={m.uuid || m.id} className='flex items-center justify-between bg-neutral-50 rounded-lg px-3 py-2'>
                    <div>
                      <div className='text-[13px] font-medium text-neutral-900'>{m.name}</div>
                      <div className='text-[11px] text-neutral-400'>{m.status} {m.is_active ? '(Active)' : '(Inactive)'}</div>
                    </div>
                    <StatusBadge status={m.is_active ? 'active' : 'inactive'} />
                  </div>
                ))}
              </div>
            </div>
            <div className='flex items-center justify-end'>
              <button onClick={onClose} className='px-4 py-2 text-[13px] font-medium text-neutral-700 border border-neutral-200 rounded-lg hover:bg-neutral-50 cursor-pointer'>Close</button>
            </div>
          </>
        ) : (
          <>
            <p className='text-[13px] text-neutral-600 mb-4'>
              This action cannot be undone. To confirm, enter the organization code <strong className='font-mono text-error'>{org?.code}</strong> below.
            </p>
            <div className='mb-4'>
              <label className='block text-[11px] font-semibold uppercase tracking-[0.5px] text-neutral-400 mb-1.5'>Organization Code</label>
              <input
                type='text'
                value={confirmCode}
                onChange={(e) => setConfirmCode(e.target.value)}
                placeholder={org?.code}
                className='w-full px-3 py-2 text-[13px] font-mono bg-white border border-neutral-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-error/20 focus:border-error'
                autoFocus
              />
              {confirmCode && confirmCode !== org?.code && (
                <p className='text-[11px] text-error mt-1'>Code does not match</p>
              )}
            </div>
            <div className='flex items-center justify-end gap-2'>
              <button onClick={onClose} className='px-4 py-2 text-[13px] font-medium text-neutral-700 border border-neutral-200 rounded-lg hover:bg-neutral-50 cursor-pointer'>Cancel</button>
              <button
                onClick={handleDelete}
                disabled={confirmCode !== org?.code || isDeleting}
                className='px-4 py-2 text-[13px] font-medium text-white bg-error rounded-lg hover:bg-error/90 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed'
              >
                {isDeleting ? 'Deleting...' : 'Delete Organization'}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  )
}

function MerchantsList ({ orgUuid, router }) {
  const [merchants, setMerchants] = useState([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    if (!orgUuid) return
    setIsLoading(true)
    api.get(ENDPOINTS.business.merchants(orgUuid))
      .then(res => {
        const list = res?.data?.data || res?.data || []
        setMerchants(list)
      })
      .catch(() => setMerchants([]))
      .finally(() => setIsLoading(false))
  }, [orgUuid])

  return (
    <div className='bg-white border border-neutral-200 rounded-xl shadow-sm mt-6'>
      <div className='flex items-center justify-between px-6 py-4 border-b border-neutral-100'>
        <div className='flex items-center gap-2'>
          <svg width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='1.8' className='text-neutral-500'>
            <path d='M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z' /><polyline points='9 22 9 12 15 12 15 22' />
          </svg>
          <span className='font-display text-[14px] font-semibold text-neutral-900'>Merchants</span>
          <span className='text-[12px] text-neutral-400 font-medium'>({merchants?.length ?? 0})</span>
        </div>
      </div>

      {isLoading ? (
        <div className='px-6 py-10 text-center text-[13px] text-neutral-400'>Loading merchants...</div>
      ) : !merchants || merchants.length === 0 ? (
        <div className='px-6 py-10 text-center'>
          <svg width='32' height='32' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='1.2' className='text-neutral-200 mx-auto mb-2'>
            <path d='M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z' /><polyline points='9 22 9 12 15 12 15 22' />
          </svg>
          <p className='text-[13px] text-neutral-500'>No merchants under this organization</p>
        </div>
      ) : (
        <div className='divide-y divide-neutral-100'>
          {merchants.map(merchant => (
            <div
              key={merchant.uuid || merchant.id}
              onClick={() => router.push(`/merchants/${merchant.slug || merchant.uuid}`)}
              className='flex items-center gap-4 px-6 py-3.5 hover:bg-neutral-50 transition-colors cursor-pointer'
            >
              {(merchant.logo_url || merchant.logo) ? (
                <img src={merchant.logo_url || merchant.logo} alt={merchant.name} className='w-9 h-9 rounded-lg object-cover border border-neutral-200 flex-shrink-0' />
              ) : (
                <div className='w-9 h-9 rounded-lg bg-action-light flex items-center justify-center flex-shrink-0'>
                  <span className='text-[12px] font-bold text-action'>{(merchant.name || '?').charAt(0).toUpperCase()}</span>
                </div>
              )}
              <div className='flex-1 min-w-0'>
                <div className='text-[13px] font-semibold text-neutral-900 truncate'>{merchant.name}</div>
                {merchant.branch_name && (
                  <div className='text-[11px] text-neutral-400 truncate'>{merchant.branch_name}</div>
                )}
              </div>
              <div className='flex items-center gap-3 flex-shrink-0'>
                <StatusBadge status={merchant.is_active ? 'active' : 'inactive'} />
                <svg width='14' height='14' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2' className='text-neutral-300'>
                  <polyline points='9 18 15 12 9 6' />
                </svg>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default function BusinessOrganizationDetailPage () {
  const { uuid } = useParams()
  const router = useRouter()
  const { data: org, isLoading, error, refresh } = useDetail(ENDPOINTS.business.detail, uuid)
  const [editOpen, setEditOpen] = useState(false)
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [toggleConfirm, setToggleConfirm] = useState(false)
  const [isToggling, setIsToggling] = useState(false)
  const { toast, showToast, dismissToast } = useToast()

  const isActive = org?.status === 'active'

  async function handleToggleStatus () {
    setToggleConfirm(false)
    setIsToggling(true)
    try {
      const res = await api.post(ENDPOINTS.business.toggleStatus(org.uuid))
      const msg = res?.data?.message || res?.message || 'Status updated'
      const deactivated = res?.data?.data?.deactivated_merchants || res?.data?.deactivated_merchants || 0
      showToast({
        title: isActive ? 'Organization deactivated' : 'Organization activated',
        description: isActive && deactivated > 0
          ? `${org.name} deactivated. ${deactivated} merchant(s) were also deactivated.`
          : msg
      })
      refresh()
    } catch (err) {
      showToast({ title: 'Error', description: err?.message || 'Failed to update status.', variant: 'error' })
    } finally {
      setIsToggling(false)
    }
  }

  if (isLoading) {
    return (
      <AppLayout breadcrumbs={['Configuration', 'Business Organizations', 'Detail']}>
        <PageSkeleton rows={3} />
      </AppLayout>
    )
  }

  if (error) {
    return (
      <AppLayout breadcrumbs={['Configuration', 'Business Organizations', 'Detail']}>
        <div>
          <div className='bg-error-light border border-error/20 rounded-xl px-5 py-4 text-[13px] text-error mb-4'>
            Failed to load organization details. Please try again later.
          </div>
          <Button variant='outline' onClick={() => router.push('/business')}>Go Back</Button>
        </div>
      </AppLayout>
    )
  }

  return (
    <AppLayout breadcrumbs={['Configuration', 'Business Organizations', 'Detail']}>
      <Toast toast={toast} onDismiss={dismissToast} />

      {org && (
        <OrgEditSheet
          open={editOpen}
          onClose={() => setEditOpen(false)}
          org={org}
          onSave={() => refresh()}
          showToast={showToast}
        />
      )}

      <DeleteDialog
        open={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        org={org}
        onDeleted={() => router.push('/business')}
        showToast={showToast}
      />

      <ConfirmDialog
        open={toggleConfirm}
        title={isActive ? 'Deactivate Organization' : 'Activate Organization'}
        message={isActive
          ? `Are you sure you want to deactivate "${org?.name}"? All active merchants under this organization will also be deactivated.`
          : `Are you sure you want to activate "${org?.name}"? Merchants will remain inactive and must be activated individually.`
        }
        confirmLabel={isToggling ? 'Processing...' : isActive ? 'Deactivate' : 'Activate'}
        variant={isActive ? 'danger' : undefined}
        disabled={isToggling}
        onConfirm={handleToggleStatus}
        onCancel={() => setToggleConfirm(false)}
      >
        {isActive && (org?.active_merchants_count > 0 || org?.merchants_count > 0) && (
          <div className='bg-warning-light border border-warning/20 rounded-lg px-3 py-2 mt-2'>
            <p className='text-[12px] text-warning font-medium'>
              <svg width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2' className='inline mr-1 -mt-0.5'>
                <path d='M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z' /><line x1='12' y1='9' x2='12' y2='13' /><line x1='12' y1='17' x2='12.01' y2='17' />
              </svg>
              {org?.active_merchants_count || org?.merchants_count || 0} merchant(s) will be deactivated
            </p>
          </div>
        )}
      </ConfirmDialog>

      <div className='pb-4'>
        <button
          onClick={() => router.back()}
          className='inline-flex items-center gap-1.5 text-brand-600 text-[13px] font-semibold mb-5 transition-opacity hover:opacity-75 bg-transparent border-0 cursor-pointer p-0'
        >
          <svg width='14' height='14' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2.5'><polyline points='15 18 9 12 15 6' /></svg>
          Back to Business Organizations
        </button>

        <div className='flex items-start justify-between mb-7 gap-4'>
          <div className='flex items-start gap-4'>
            {org?.logo_url ? (
              <img src={org.logo_url} alt={org.name} className='w-14 h-14 rounded-xl object-cover border border-neutral-200 flex-shrink-0' />
            ) : (
              <div className='w-14 h-14 rounded-xl bg-[#E8F5EC] flex items-center justify-center text-[#4FA968] flex-shrink-0 border border-neutral-200'>
                <OrgIcon />
              </div>
            )}
            <div className='flex flex-col gap-2'>
              <h1 className='font-display text-[26px] font-bold text-neutral-900 leading-tight'>{org?.name ?? '—'}</h1>
              <div className='flex items-center gap-2.5 flex-wrap'>
                <StatusBadge status={org?.status ?? 'inactive'} />
                <span className='text-[12px] text-neutral-500 font-mono'>{org?.code ?? '—'}</span>
              </div>
            </div>
          </div>
          <div className='flex items-center gap-2 flex-shrink-0'>
            <Button
              variant='outline'
              onClick={() => setToggleConfirm(true)}
              disabled={isToggling}
              className={isActive
                ? 'text-error border-error/30 bg-error-light hover:bg-error/15'
                : 'text-success border-success/30 bg-success-light hover:bg-success/15'
              }
            >
              {isActive ? 'Deactivate' : 'Activate'}
            </Button>
            <Button
              variant='outline'
              icon={<svg width='13' height='13' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='1.8' strokeLinecap='round' strokeLinejoin='round'><path d='M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7'/><path d='M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4z'/></svg>}
              onClick={() => setEditOpen(true)}
            >
              Edit
            </Button>
            <Button
              variant='outline'
              className='text-error border-error/30 hover:bg-error-light'
              icon={<svg width='13' height='13' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='1.8' strokeLinecap='round' strokeLinejoin='round'><polyline points='3 6 5 6 21 6' /><path d='M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2' /><line x1='10' y1='11' x2='10' y2='17' /><line x1='14' y1='11' x2='14' y2='17' /></svg>}
              onClick={() => setDeleteOpen(true)}
            >
              Delete
            </Button>
          </div>
        </div>

        <div className='grid grid-cols-2 gap-4 mb-6'>
          {[
            { label: 'Merchants', value: org?.merchants_count ?? 0 },
            { label: 'Status', value: org?.status ? (org.status.charAt(0).toUpperCase() + org.status.slice(1)) : '—' },
          ].map((stat) => (
            <div key={stat.label} className='bg-white border border-neutral-200 rounded-xl p-4 shadow-sm'>
              <div className='text-[11px] font-semibold uppercase tracking-[0.5px] text-neutral-400 mb-1.5'>{stat.label}</div>
              <div className='font-display text-[20px] font-bold text-neutral-900'>{stat.value}</div>
            </div>
          ))}
        </div>

        <div className='grid grid-cols-[3fr_2fr] gap-6 items-start max-[1200px]:grid-cols-1'>
          <div className='flex flex-col gap-5'>
            <div className='bg-white border border-neutral-200 rounded-xl p-6 shadow-sm'>
              <div className='flex items-center justify-between mb-5'>
                <span className='font-display text-[14px] font-semibold text-neutral-900'>Organization Information</span>
              </div>
              <div className='grid grid-cols-2 gap-4'>
                <FieldGroup label='Organization Name' value={org?.name} />
                <FieldGroup label='Code' value={org?.code} mono />
                <FieldGroup label='Description' value={org?.description} full />
              </div>
            </div>
          </div>

          <div className='flex flex-col gap-5'>
<div className='bg-white border border-neutral-200 rounded-xl p-6 shadow-sm'>
              <div className='text-[14px] font-semibold text-neutral-900 mb-4 font-display'>Activity History</div>
              <ActivityTimeline modelType='business-organization' modelId={uuid} maxItems={10} />
            </div>
          </div>
        </div>

        <MerchantsList orgUuid={uuid} router={router} />
      </div>
    </AppLayout>
  )
}

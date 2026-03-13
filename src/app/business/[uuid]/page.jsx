'use client'

import { useState } from 'react'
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

function OrgEditSheet ({ open, onClose, org, onSave, showToast }) {
  const [isSaving, setIsSaving] = useState(false)
  const [formError, setFormError] = useState(null)
  const [isDirty, setIsDirty] = useState(false)
  const [showDirtyConfirm, setShowDirtyConfirm] = useState(false)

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
    if (!formData.get('logo')?.size) formData.delete('logo')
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
      {showDirtyConfirm && (
        <div className='fixed inset-0 z-[60] flex items-center justify-center'>
          <div className='absolute inset-0 bg-black/40' onClick={() => setShowDirtyConfirm(false)} />
          <div className='relative bg-white rounded-xl shadow-xl max-w-[400px] w-full mx-4 p-6'>
            <h3 className='text-[16px] font-semibold text-neutral-900 mb-2'>Unsaved changes</h3>
            <p className='text-[13px] text-neutral-600 mb-5'>You have unsaved changes. Are you sure you want to close without saving?</p>
            <div className='flex items-center justify-end gap-2'>
              <button onClick={() => setShowDirtyConfirm(false)} className='px-4 py-2 text-[13px] font-medium text-neutral-700 border border-neutral-200 rounded-lg hover:bg-neutral-50 cursor-pointer'>Cancel</button>
              <button onClick={() => { setShowDirtyConfirm(false); setIsDirty(false); onClose?.() }} className='px-4 py-2 text-[13px] font-medium text-white bg-error rounded-lg hover:bg-error/90 cursor-pointer'>Discard</button>
            </div>
          </div>
        </div>
      )}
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
            <input
              name='logo'
              type='file'
              accept='image/*'
              className='w-full text-[13px] text-neutral-600 file:mr-3 file:py-1.5 file:px-3 file:rounded-md file:border file:border-neutral-200 file:text-[12px] file:font-medium file:bg-surface-base file:text-neutral-700 file:cursor-pointer hover:file:bg-neutral-50'
            />
            <p className='text-[11px] text-neutral-400 mt-1'>300x300px recommended. Max 2MB.</p>
          </FormField>
        </form>
      </Sheet>
    </>
  )
}

export default function BusinessOrganizationDetailPage () {
  const { uuid } = useParams()
  const router = useRouter()
  const { data: org, isLoading, error, refresh } = useDetail(ENDPOINTS.business.detail, uuid)
  const [editOpen, setEditOpen] = useState(false)
  const { toast, showToast, dismissToast } = useToast()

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
                  icon={<svg width='13' height='13' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='1.8' strokeLinecap='round' strokeLinejoin='round'><path d='M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7'/><path d='M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4z'/></svg>}
                  onClick={() => setEditOpen(true)}
                >
                  Edit
                </Button>
              </div>
            </div>

            {/* Stats Strip */}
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

            {/* Detail Grid */}
            <div className='grid grid-cols-[3fr_2fr] gap-6 items-start max-[1200px]:grid-cols-1'>
              {/* LEFT */}
              <div className='flex flex-col gap-5'>
                {/* Organization Information */}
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

              {/* RIGHT */}
              <div className='flex flex-col gap-5'>
                {/* Logo */}
                {org?.logo_url && (
                  <div className='bg-white border border-neutral-200 rounded-xl p-6 shadow-sm'>
                    <div className='text-[14px] font-semibold text-neutral-900 mb-4 font-display'>Organization Logo</div>
                    <img
                      src={org.logo_url}
                      alt={`${org.name} logo`}
                      className='w-[120px] h-[120px] object-contain rounded-xl border border-neutral-200'
                    />
                  </div>
                )}

                {/* Audit */}
                <div className='bg-white border border-neutral-200 rounded-xl p-6 shadow-sm'>
                  <div className='text-[14px] font-semibold text-neutral-900 mb-4 font-display'>Audit Info</div>
                  <div className='flex flex-col gap-3'>
                    <FieldGroup label='Created By' value={org?.created_by} />
                    <FieldGroup label='Created At' value={org?.created_at} />
                    <FieldGroup label='Last Updated By' value={org?.updated_by} />
                    <FieldGroup label='Last Updated At' value={org?.updated_at} />
                  </div>
                </div>
              </div>
            </div>
      </div>
    </AppLayout>
  )
}

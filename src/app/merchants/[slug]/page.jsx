'use client'

import { useState, useEffect, useCallback, useRef, useMemo } from 'react'
import useSWR from 'swr'
import { useParams, useRouter } from 'next/navigation'
import { useQueryState, parseAsString } from 'nuqs'
import AppLayout from '@/components/layout/AppLayout'
import StatusBadge from '@/components/ui/StatusBadge'
import Button from '@/components/ui/Button'
import Modal from '@/components/ui/Modal'
import Sheet from '@/components/ui/Sheet'
import FormField from '@/components/ui/FormField'
import Input from '@/components/ui/Input'
import Toast from '@/components/ui/Toast'
import useToast from '@/hooks/useToast'
import Skeleton from '@/components/ui/Skeleton'
import useDetail from '@/hooks/useDetail'
import useAuthStore from '@/stores/authStore'
import api from '@/lib/api'
import { ENDPOINTS } from '@/lib/endpoints'
import ActivityTimeline from '@/components/ui/ActivityTimeline'

const GALLERY_TYPES = [
  { key: 'gallery_photos', label: 'Photos', limit: 15 },
  { key: 'gallery_interiors', label: 'Interiors', limit: 10 },
  { key: 'gallery_exteriors', label: 'Exteriors', limit: 10 },
  { key: 'gallery_feature_images', label: 'Feature Image', limit: 1 }
]

const TAB_DEFINITIONS = [
  { key: 'overview', label: 'Overview', icon: <svg width='14' height='14' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='1.8'><rect x='3' y='3' width='18' height='18' rx='2' /><line x1='3' y1='9' x2='21' y2='9' /><line x1='9' y1='21' x2='9' y2='9' /></svg> },
  { key: 'menu', label: 'Menu', icon: <svg width='14' height='14' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='1.8'><path d='M3 6h18M3 12h18M3 18h18' /></svg> },
  { key: 'gallery', label: 'Gallery', icon: <svg width='14' height='14' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='1.8'><rect x='3' y='3' width='18' height='18' rx='2' ry='2' /><circle cx='8.5' cy='8.5' r='1.5' /><polyline points='21 15 16 10 5 21' /></svg> },
  { key: 'reviews', label: 'Reviews', icon: <svg width='14' height='14' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='1.8'><polygon points='12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2' /></svg> },
  { key: 'activity', label: 'Activity', icon: <svg width='14' height='14' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='1.8'><polyline points='22 12 18 12 15 21 9 3 6 12 2 12' /></svg> }
]

function GallerySection ({ merchantUuid, showToast }) {
  const [galleryTab, setGalleryTab] = useState('gallery_photos')
  const [images, setImages] = useState({})
  const [uploading, setUploading] = useState(false)
  const [deleting, setDeleting] = useState(null)
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [selectedMedia, setSelectedMedia] = useState(null)
  const [replacing, setReplacing] = useState(null)
  const fileRef = useRef(null)
  const replaceRef = useRef(null)

  const loadImages = useCallback(async (type) => {
    if (!merchantUuid) return
    try {
      const res = await api.get(ENDPOINTS.merchants.gallery(merchantUuid, type))
      const raw = res?.data?.data || res?.data || []
      const items = Array.isArray(raw) ? raw : []
      const normalized = items.map(item => {
        if (item.attributes) return { id: item.id, ...item.attributes }
        return item
      })
      setImages(prev => ({ ...prev, [type]: normalized }))
    } catch {
      setImages(prev => ({ ...prev, [type]: [] }))
    }
  }, [merchantUuid])

  useEffect(() => {
    GALLERY_TYPES.forEach(t => loadImages(t.key))
  }, [loadImages])

  async function handleUpload (e) {
    const files = Array.from(e.target.files || [])
    if (!files.length) return
    setUploading(true)
    try {
      const form = new FormData()
      form.append('type', galleryTab)
      files.forEach(f => form.append('gallery[]', f))
      await api.post(ENDPOINTS.merchants.galleryUpload(merchantUuid), form)
      showToast({ title: 'Upload successful', description: `${files.length} image(s) uploaded` })
      await loadImages(galleryTab)
    } catch (err) {
      const rawMsg = err?.message || err?.error_message || ''
      const description = rawMsg.includes('cannot be opened') || rawMsg.includes('server')
        ? 'Could not upload images. Please try again.'
        : rawMsg || 'Could not upload images'
      showToast({ title: 'Upload failed', description, variant: 'error' })
    } finally {
      setUploading(false)
      if (fileRef.current) fileRef.current.value = ''
    }
  }

  async function handleDelete () {
    if (!selectedMedia) return
    setDeleting(selectedMedia.id)
    try {
      await api.delete(ENDPOINTS.merchants.galleryMedia(merchantUuid, selectedMedia.id))
      showToast({ title: 'Image deleted' })
      await loadImages(galleryTab)
    } catch (err) {
      showToast({ title: 'Delete failed', description: err.message || 'Could not delete image', variant: 'error' })
    } finally {
      setDeleting(null)
      setShowDeleteModal(false)
      setSelectedMedia(null)
    }
  }

  async function handleReplace (e) {
    const file = e.target.files?.[0]
    if (!file || !replacing) return
    try {
      const form = new FormData()
      form.append('photo', file)
      await api.put(ENDPOINTS.merchants.galleryMedia(merchantUuid, replacing), form)
      showToast({ title: 'Image replaced' })
      await loadImages(galleryTab)
    } catch (err) {
      showToast({ title: 'Replace failed', description: err.message || 'Could not replace image', variant: 'error' })
    } finally {
      setReplacing(null)
      if (replaceRef.current) replaceRef.current.value = ''
    }
  }

  const currentImages = images[galleryTab] || []
  const currentType = GALLERY_TYPES.find(t => t.key === galleryTab)
  const totalImages = GALLERY_TYPES.reduce((sum, t) => sum + (images[t.key] || []).length, 0)

  return (
    <div className='bg-white border border-neutral-200 rounded-xl p-6 shadow-sm'>
      <Modal
        open={showDeleteModal}
        variant='delete'
        title='Delete Image?'
        message='Are you sure you want to delete this image? This action cannot be undone.'
        onClose={() => { setShowDeleteModal(false); setSelectedMedia(null) }}
        onConfirm={handleDelete}
        isLoading={!!deleting}
      />
      <div className='flex items-center justify-between mb-4'>
        <div className='flex items-center gap-2'>
          <span className='font-display text-[14px] font-semibold text-neutral-900'>Photo Gallery</span>
          <span className='text-[11px] font-semibold px-1.5 py-[1px] rounded-full bg-neutral-100 text-neutral-500'>{totalImages} images</span>
        </div>
        <div className='flex items-center gap-2'>
          <input
            ref={fileRef}
            type='file'
            accept='image/jpeg,image/png,image/jpg'
            multiple={currentType?.limit > 1}
            className='hidden'
            onChange={handleUpload}
          />
          <Button
            variant='action'
            size='sm'
            loading={uploading}
            onClick={() => fileRef.current?.click()}
            icon={<svg width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2'><line x1='12' y1='5' x2='12' y2='19' /><line x1='5' y1='12' x2='19' y2='12' /></svg>}
          >
            Upload
          </Button>
        </div>
      </div>
      <p className='text-[11px] text-neutral-400 mb-3'>Accepted: JPG, PNG. Max 2MB per file.</p>
      <div className='flex gap-1 mb-4 border-b border-neutral-100'>
        {GALLERY_TYPES.map(t => (
          <button
            key={t.key}
            type='button'
            onClick={() => setGalleryTab(t.key)}
            className={`px-3 py-2 text-[12px] font-medium border-b-2 transition-colors cursor-pointer bg-transparent border-x-0 border-t-0 ${galleryTab === t.key ? 'border-brand-500 text-brand-600' : 'border-transparent text-neutral-500 hover:text-neutral-700'}`}
          >
            {t.label} ({(images[t.key] || []).length}/{t.limit})
          </button>
        ))}
      </div>
      {currentImages.length === 0 ? (
        <div className='flex flex-col items-center justify-center py-10 text-neutral-400'>
          <svg width='32' height='32' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='1.5'><rect x='3' y='3' width='18' height='18' rx='2' ry='2' /><circle cx='8.5' cy='8.5' r='1.5' /><polyline points='21 15 16 10 5 21' /></svg>
          <span className='text-[13px] mt-2'>No {currentType?.label.toLowerCase()} uploaded</span>
        </div>
      ) : (
        <div className='grid grid-cols-4 gap-3'>
          <input ref={replaceRef} type='file' accept='image/jpeg,image/png,image/jpg' className='hidden' onChange={handleReplace} />
          {currentImages.map(img => (
            <div key={img.id} className='group relative aspect-square rounded-lg overflow-hidden border border-neutral-200 bg-neutral-50'>
              <img src={img.original_url} alt={img.file_name} className='w-full h-full object-cover' />
              <div className='absolute inset-0 bg-black/0 group-hover:bg-black/40 transition-colors flex items-center justify-center gap-2 opacity-0 group-hover:opacity-100'>
                <button
                  type='button'
                  onClick={() => { setReplacing(img.id); replaceRef.current?.click() }}
                  className='w-8 h-8 rounded-full bg-white/90 flex items-center justify-center cursor-pointer border-none hover:bg-white transition-colors'
                  title='Replace'
                  aria-label='Replace image'
                >
                  <svg width='14' height='14' viewBox='0 0 24 24' fill='none' stroke='#374151' strokeWidth='2'><path d='M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7' /><path d='M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z' /></svg>
                </button>
                <button
                  type='button'
                  onClick={() => { setSelectedMedia(img); setShowDeleteModal(true) }}
                  className='w-8 h-8 rounded-full bg-white/90 flex items-center justify-center cursor-pointer border-none hover:bg-white transition-colors'
                  title='Delete'
                  aria-label='Delete image'
                >
                  <svg width='14' height='14' viewBox='0 0 24 24' fill='none' stroke='#EF4444' strokeWidth='2'><polyline points='3 6 5 6 21 6' /><path d='M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2' /></svg>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

function CategoryImageUpload ({ value, onChange, existingUrl }) {
  const inputRef = useRef(null)
  const [preview, setPreview] = useState(existingUrl || null)

  useEffect(() => { setPreview(existingUrl || null) }, [existingUrl])

  function handleFile (e) {
    const file = e.target.files?.[0]
    if (!file) return
    setPreview(URL.createObjectURL(file))
    onChange(file)
  }

  function handleRemove () {
    setPreview(null)
    onChange(null)
    if (inputRef.current) inputRef.current.value = ''
  }

  return (
    <div className='flex items-center gap-4'>
      {preview ? (
        <div className='relative w-16 h-16 rounded-lg overflow-hidden border border-neutral-200 flex-shrink-0'>
          <img src={preview} alt='Category image' className='w-full h-full object-cover' />
          <button
            type='button'
            onClick={handleRemove}
            className='absolute -top-0.5 -right-0.5 w-5 h-5 bg-error text-white rounded-full flex items-center justify-center text-[11px] leading-none shadow cursor-pointer hover:bg-error/80 border-none'
          >
            ×
          </button>
        </div>
      ) : (
        <div
          onClick={() => inputRef.current?.click()}
          className='w-16 h-16 rounded-lg border-2 border-dashed border-neutral-200 flex flex-col items-center justify-center flex-shrink-0 cursor-pointer hover:border-brand-400 hover:bg-brand-50/30 transition-colors'
        >
          <svg width='18' height='18' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='1.5' className='text-neutral-300'>
            <rect x='3' y='3' width='18' height='18' rx='2' /><circle cx='8.5' cy='8.5' r='1.5' /><polyline points='21 15 16 10 5 21' />
          </svg>
        </div>
      )}
      <div className='flex-1'>
        <button
          type='button'
          onClick={() => inputRef.current?.click()}
          className='px-3 py-1.5 text-[12px] font-medium text-action border border-action/30 rounded-md bg-action-light hover:bg-action/15 transition-colors cursor-pointer'
        >
          {preview ? 'Change Image' : 'Upload Image'}
        </button>
        <p className='text-[11px] text-neutral-400 mt-1'>JPG, PNG or WebP. Max 2MB.</p>
        <input ref={inputRef} type='file' accept='image/jpeg,image/png,image/webp' onChange={handleFile} className='hidden' />
      </div>
    </div>
  )
}

function MenuSection ({ merchantUuid, lobId, showToast }) {
  const [groups, setGroups] = useState([])
  const [loading, setLoading] = useState(true)
  const [showGroupSheet, setShowGroupSheet] = useState(false)
  const [editingGroup, setEditingGroup] = useState(null)
  const [groupImageFile, setGroupImageFile] = useState(null)
  const [savingGroup, setSavingGroup] = useState(false)
  const [groupFormError, setGroupFormError] = useState(null)
  const [deleteGroupTarget, setDeleteGroupTarget] = useState(null)
  const [deletingGroup, setDeletingGroup] = useState(false)
  const [showItemModal, setShowItemModal] = useState(false)
  const [editingItem, setEditingItem] = useState(null)
  const [itemGroupUuid, setItemGroupUuid] = useState(null)
  const [itemForm, setItemForm] = useState({ name: '', price: '', description: '', is_featured: false })
  const [itemImageFile, setItemImageFile] = useState(null)
  const [savingItem, setSavingItem] = useState(false)
  const [deleteItemTarget, setDeleteItemTarget] = useState(null)
  const [deletingItem, setDeletingItem] = useState(false)
  const [dynamicFields, setDynamicFields] = useState({})

  const { data: lobFieldsData } = useSWR(lobId ? ENDPOINTS.merchants.serviceFields(lobId) : null)
  const lobFields = lobFieldsData?.fields || lobFieldsData?.data?.fields || []

  const fetchGroups = useCallback(async () => {
    if (!merchantUuid) return
    setLoading(true)
    try {
      const res = await api.get(ENDPOINTS.merchants.servicesGroups(merchantUuid), { params: { include: 'properties' } })
      const raw = res?.data?.data || res?.data || []
      const included = res?.data?.included || []
      const normalized = Array.isArray(raw)
        ? raw.map(g => {
          const attrs = g.attributes || g
          const relRefs = g.relationships?.properties?.data || []
          const props = relRefs.length
            ? relRefs.map(ref => included.find(i => i.type === ref.type && String(i.id) === String(ref.id))).filter(Boolean)
            : attrs.properties?.data || attrs.properties || []
          return {
            id: g.id || attrs.id,
            uuid: attrs.uuid || g.id,
            name: attrs.name,
            description: attrs.description,
            status: attrs.status,
            image_url: attrs.image_url || null,
            services: props
              .filter(p => (p.attributes || p).status !== 'inactive')
              .map(p => {
                const pa = p.attributes || p
                return {
                  id: p.id || pa.id,
                  uuid: pa.uuid || p.id,
                  name: pa.name,
                  description: pa.description,
                  price: pa.price,
                  status: pa.status,
                  is_featured: pa.is_featured,
                  image: pa.image_url || pa.media?.[0]?.original_url || pa.meta?.media?.banner || null
                }
              })
          }
        })
        : []
      setGroups(normalized)
    } catch {
      setGroups([])
    } finally {
      setLoading(false)
    }
  }, [merchantUuid])

  useEffect(() => { fetchGroups() }, [fetchGroups])

  function openAddGroup () {
    setEditingGroup(null)
    setGroupImageFile(null)
    setGroupFormError(null)
    setShowGroupSheet(true)
  }

  function openEditGroup (group) {
    setEditingGroup(group)
    setGroupImageFile(null)
    setGroupFormError(null)
    setShowGroupSheet(true)
  }

  async function handleSaveGroup (e) {
    e.preventDefault()
    if (savingGroup) return
    const formData = new FormData(e.target)
    if (!formData.get('name')?.trim()) return
    formData.set('name', formData.get('name').trim())
    const desc = formData.get('description')?.trim()
    if (desc) formData.set('description', desc)
    else formData.delete('description')
    formData.append('merchant_uuid', merchantUuid)
    formData.delete('image')
    if (groupImageFile) formData.append('image', groupImageFile)

    setSavingGroup(true)
    setGroupFormError(null)
    try {
      if (editingGroup) {
        formData.append('_method', 'PUT')
        await api.post(ENDPOINTS.merchants.serviceGroup(editingGroup.uuid), formData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        })
        showToast({ title: 'Category updated' })
      } else {
        await api.post(ENDPOINTS.merchants.serviceGroupCreate, formData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        })
        showToast({ title: 'Category created' })
      }
      setShowGroupSheet(false)
      await fetchGroups()
    } catch (err) {
      const errors = err.errors
      const msg = errors
        ? Object.values(errors).flat().join('\n')
        : err?.response?.data?.message || err.message || 'Something went wrong'
      setGroupFormError(msg)
      showToast({ title: 'Save failed', description: errors ? Object.values(errors).flat()[0] : msg, variant: 'error' })
    } finally {
      setSavingGroup(false)
    }
  }

  async function handleDeleteGroup () {
    if (!deleteGroupTarget) return
    setDeletingGroup(true)
    try {
      await api.delete(ENDPOINTS.merchants.serviceGroup(deleteGroupTarget.uuid))
      showToast({ title: 'Category deleted' })
      setDeleteGroupTarget(null)
      await fetchGroups()
    } catch (err) {
      showToast({ title: 'Delete failed', description: err?.response?.data?.message || err.message || 'Something went wrong', variant: 'error' })
    } finally {
      setDeletingGroup(false)
    }
  }

  function openAddItem (groupUuid) {
    setEditingItem(null)
    setItemGroupUuid(groupUuid)
    setItemForm({ name: '', price: '', description: '', is_featured: false })
    setItemImageFile(null)
    setDynamicFields({})
    setShowItemModal(true)
  }

  function openEditItem (item, groupUuid) {
    setEditingItem(item)
    setItemGroupUuid(groupUuid)
    setItemForm({ name: item.name || '', price: item.price ?? '', description: item.description || '', is_featured: !!item.is_featured })
    setItemImageFile(null)
    const existing = {}
    if (item.propertyValues) {
      item.propertyValues.forEach(pv => {
        if (pv.slugs) existing[pv.slugs] = pv.value_id || pv.value || ''
      })
    }
    setDynamicFields(existing)
    setShowItemModal(true)
  }

  async function handleSaveItem () {
    if (!itemForm.name.trim() || itemForm.price === '') return
    setSavingItem(true)
    try {
      const formData = new FormData()
      formData.append('name', itemForm.name.trim())
      formData.append('price', Number(itemForm.price))
      formData.append('description', itemForm.description?.trim() || '')
      formData.append('service_group_uuid', itemGroupUuid)
      formData.append('is_featured', itemForm.is_featured ? '1' : '0')
      if (itemImageFile) formData.append('banner', itemImageFile)
      Object.entries(dynamicFields).forEach(([key, val]) => {
        if (Array.isArray(val)) {
          val.forEach(v => formData.append(`${key}[]`, v))
        } else if (val !== '' && val != null) {
          formData.append(key, val)
        }
      })
      if (editingItem) {
        formData.append('_method', 'PUT')
        await api.post(ENDPOINTS.merchants.serviceItem(editingItem.id), formData, { headers: { 'Content-Type': 'multipart/form-data' } })
        showToast({ title: 'Item updated' })
      } else {
        await api.post(ENDPOINTS.merchants.serviceItemCreate, formData, { headers: { 'Content-Type': 'multipart/form-data' } })
        showToast({ title: 'Item added' })
      }
      setShowItemModal(false)
      await fetchGroups()
    } catch (err) {
      showToast({ title: 'Save failed', description: err?.response?.data?.message || err.message || 'Something went wrong', variant: 'error' })
    } finally {
      setSavingItem(false)
    }
  }

  async function handleDeleteItem () {
    if (!deleteItemTarget) return
    setDeletingItem(true)
    try {
      await api.delete(ENDPOINTS.merchants.serviceItem(deleteItemTarget.id))
      showToast({ title: 'Item deleted' })
      setDeleteItemTarget(null)
      await fetchGroups()
    } catch (err) {
      showToast({ title: 'Delete failed', description: err?.response?.data?.message || err.message || 'Something went wrong', variant: 'error' })
    } finally {
      setDeletingItem(false)
    }
  }

  if (loading) {
    return (
      <div className='space-y-4'>
        {[1, 2].map(i => (
          <div key={i} className='bg-white border border-neutral-200 rounded-xl p-6 shadow-sm'>
            <Skeleton className='h-5 w-40 mb-4' />
            <div className='grid grid-cols-2 gap-3 max-sm:grid-cols-1'>
              {[1, 2, 3, 4].map(j => <Skeleton key={j} className='h-16 rounded-lg' />)}
            </div>
          </div>
        ))}
      </div>
    )
  }

  return (
    <div className='space-y-4'>
      <Modal
        open={!!deleteGroupTarget}
        variant='delete'
        title='Delete Category?'
        message={<span>Are you sure you want to delete <strong>{deleteGroupTarget?.name}</strong>? All items in this category will also be removed.</span>}
        onClose={() => setDeleteGroupTarget(null)}
        onConfirm={handleDeleteGroup}
        isLoading={deletingGroup}
      />
      <Modal
        open={!!deleteItemTarget}
        variant='delete'
        title='Delete Item?'
        message={<span>Are you sure you want to delete <strong>{deleteItemTarget?.name}</strong>?</span>}
        onClose={() => setDeleteItemTarget(null)}
        onConfirm={handleDeleteItem}
        isLoading={deletingItem}
      />
      <Sheet
        open={showGroupSheet}
        onClose={() => setShowGroupSheet(false)}
        title={editingGroup ? 'Edit Category' : 'Add Category'}
        description={editingGroup ? `Editing: ${editingGroup.name}` : 'Create a new menu category'}
        width='sm'
        footer={
          <>
            <Button variant='outline' type='button' onClick={() => setShowGroupSheet(false)}>Cancel</Button>
            <Button type='submit' form='category-form' disabled={savingGroup}>
              {savingGroup ? 'Saving...' : editingGroup ? 'Save Changes' : 'Create'}
            </Button>
          </>
        }
      >
        <form id='category-form' onSubmit={handleSaveGroup} className='space-y-4'>
          {groupFormError && (
            <div className='text-[13px] text-error bg-error-light border border-error/20 rounded-lg px-3 py-2'>
              {groupFormError.includes('\n')
                ? <ul className='list-disc list-inside space-y-0.5'>{groupFormError.split('\n').map((e, i) => <li key={i}>{e}</li>)}</ul>
                : groupFormError}
            </div>
          )}
          <FormField label='Category Name' required>
            <Input name='name' defaultValue={editingGroup?.name} placeholder='e.g. Main Course, Beverages' required />
          </FormField>
          <FormField label='Description'>
            <textarea
              name='description'
              defaultValue={editingGroup?.description}
              placeholder='Brief description of this category'
              rows={3}
              className='w-full px-3 py-2 text-[13px] bg-white border border-neutral-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-400 resize-none'
            />
          </FormField>
          <FormField label='Category Image'>
            <CategoryImageUpload
              value={groupImageFile}
              onChange={setGroupImageFile}
              existingUrl={editingGroup?.image_url}
            />
          </FormField>
        </form>
      </Sheet>
      <Modal
        open={showItemModal}
        variant='form'
        title={editingItem ? 'Edit Item' : 'Add Item'}
        confirmLabel={editingItem ? 'Save' : 'Add'}
        onClose={() => setShowItemModal(false)}
        onConfirm={handleSaveItem}
        isLoading={savingItem}
        message={
          <div className='space-y-4'>
            <div className='grid grid-cols-2 gap-4'>
              <div>
                <label className='block text-[12px] font-medium text-neutral-600 mb-1.5'>Name *</label>
                <input
                  value={itemForm.name}
                  onChange={(e) => setItemForm(prev => ({ ...prev, name: e.target.value }))}
                  placeholder='e.g. Grilled Chicken'
                  className='w-full px-3 py-2 text-[13px] border border-neutral-200 rounded-lg bg-white text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-400'
                />
              </div>
              <div>
                <label className='block text-[12px] font-medium text-neutral-600 mb-1.5'>Price *</label>
                <div className='relative'>
                  <span className='absolute left-3 top-1/2 -translate-y-1/2 text-[13px] text-neutral-400'>&#8369;</span>
                  <input
                    type='number'
                    value={itemForm.price}
                    onChange={(e) => setItemForm(prev => ({ ...prev, price: e.target.value }))}
                    placeholder='0.00'
                    min='0'
                    step='0.01'
                    className='w-full pl-7 pr-3 py-2 text-[13px] border border-neutral-200 rounded-lg bg-white text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-400'
                  />
                </div>
              </div>
            </div>
            <div>
              <label className='block text-[12px] font-medium text-neutral-600 mb-1.5'>Description</label>
              <textarea
                value={itemForm.description}
                onChange={(e) => setItemForm(prev => ({ ...prev, description: e.target.value }))}
                placeholder='Optional description...'
                className='w-full px-3 py-2 text-[13px] border border-neutral-200 rounded-lg bg-white text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-400 resize-none h-20'
              />
            </div>
            <div>
              <label className='block text-[12px] font-medium text-neutral-600 mb-1.5'>Image</label>
              <div className='flex items-center gap-3'>
                {(itemImageFile || (editingItem?.image && !itemImageFile)) && (
                  <img
                    src={itemImageFile ? URL.createObjectURL(itemImageFile) : editingItem.image}
                    alt='Item preview'
                    className='w-16 h-16 rounded-lg object-cover border border-neutral-200 flex-shrink-0'
                  />
                )}
                <label className='flex items-center gap-2 px-3 py-2 text-[12px] font-medium text-brand-600 bg-brand-50 rounded-lg cursor-pointer hover:bg-brand-100 transition-colors'>
                  <svg width='14' height='14' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2'><path d='M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4' /><polyline points='17 8 12 3 7 8' /><line x1='12' y1='3' x2='12' y2='15' /></svg>
                  {itemImageFile || editingItem?.image ? 'Change Image' : 'Upload Image'}
                  <input
                    type='file'
                    accept='image/*'
                    className='hidden'
                    onChange={(e) => { if (e.target.files?.[0]) setItemImageFile(e.target.files[0]) }}
                  />
                </label>
                {itemImageFile && (
                  <button
                    type='button'
                    onClick={() => setItemImageFile(null)}
                    className='text-[11px] text-neutral-400 hover:text-red-500 cursor-pointer bg-transparent border-none'
                  >
                    Remove
                  </button>
                )}
              </div>
            </div>
            {Array.isArray(lobFields) && lobFields.length > 0 && (
              <div className='border-t border-neutral-100 pt-4 space-y-3'>
                <div className='text-[11px] font-semibold text-neutral-500 uppercase tracking-wider'>Category Fields</div>
                {lobFields.map(field => {
                  const key = field.slugs
                  const values = Array.isArray(field.values) ? field.values : []
                  const isRequired = field.setting?.is_required
                  const fieldType = field.type

                  if (fieldType === 'selectbox' || fieldType === 'radio') {
                    return (
                      <div key={field.id}>
                        <label className='block text-[12px] font-medium text-neutral-600 mb-1.5'>
                          {field.name}{isRequired && ' *'}
                        </label>
                        <select
                          value={dynamicFields[key] || ''}
                          onChange={(e) => setDynamicFields(prev => ({ ...prev, [key]: e.target.value }))}
                          className='w-full px-3 py-2 text-[13px] border border-neutral-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-400'
                        >
                          <option value=''>Select {field.name}...</option>
                          {values.map(v => (
                            <option key={v.id} value={v.id}>{v.name}</option>
                          ))}
                        </select>
                      </div>
                    )
                  }

                  if (fieldType === 'checkbox') {
                    return (
                      <div key={field.id}>
                        <label className='block text-[12px] font-medium text-neutral-600 mb-1.5'>
                          {field.name}{isRequired && ' *'}
                        </label>
                        <div className='flex flex-wrap gap-2'>
                          {values.map(v => {
                            const selected = Array.isArray(dynamicFields[key]) && dynamicFields[key].includes(String(v.id))
                            return (
                              <label key={v.id} className='flex items-center gap-1.5 text-[12px] text-neutral-700 cursor-pointer'>
                                <input
                                  type='checkbox'
                                  checked={selected}
                                  onChange={(e) => {
                                    const curr = Array.isArray(dynamicFields[key]) ? [...dynamicFields[key]] : []
                                    if (e.target.checked) curr.push(String(v.id))
                                    else curr.splice(curr.indexOf(String(v.id)), 1)
                                    setDynamicFields(prev => ({ ...prev, [key]: curr }))
                                  }}
                                  className='w-3.5 h-3.5 rounded border-neutral-300 text-brand-600'
                                />
                                {v.name}
                              </label>
                            )
                          })}
                        </div>
                      </div>
                    )
                  }

                  return (
                    <div key={field.id}>
                      <label className='block text-[12px] font-medium text-neutral-600 mb-1.5'>
                        {field.name}{isRequired && ' *'}
                      </label>
                      <input
                        type={field.setting?.is_number ? 'number' : 'text'}
                        value={dynamicFields[key] || ''}
                        onChange={(e) => setDynamicFields(prev => ({ ...prev, [key]: e.target.value }))}
                        placeholder={field.setting?.placeholder || `Enter ${field.name}...`}
                        min={field.setting?.min}
                        max={field.setting?.max}
                        className='w-full px-3 py-2 text-[13px] border border-neutral-200 rounded-lg bg-white text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-400'
                      />
                    </div>
                  )
                })}
              </div>
            )}
            <label className='flex items-center gap-2 cursor-pointer'>
              <input
                type='checkbox'
                checked={itemForm.is_featured}
                onChange={(e) => setItemForm(prev => ({ ...prev, is_featured: e.target.checked }))}
                className='w-4 h-4 rounded border-neutral-300 text-brand-600 focus:ring-brand-500'
              />
              <span className='text-[13px] text-neutral-700'>Featured item</span>
            </label>
          </div>
        }
      />

      <div className='flex items-center justify-between'>
        <span className='font-display text-[14px] font-semibold text-neutral-900'>Menu Categories</span>
        <Button variant='action' size='sm' onClick={openAddGroup}
          icon={<svg width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2'><line x1='12' y1='5' x2='12' y2='19' /><line x1='5' y1='12' x2='19' y2='12' /></svg>}
        >
          Add Category
        </Button>
      </div>

      {groups.length === 0
        ? (
          <div className='bg-white border border-neutral-200 rounded-xl p-6 shadow-sm'>
            <div className='flex flex-col items-center justify-center py-12 text-neutral-400'>
              <svg width='32' height='32' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='1.5'>
                <path d='M3 6h18M3 12h18M3 18h18' />
              </svg>
              <span className='text-[13px] mt-2'>No menu categories yet. Add one to get started.</span>
            </div>
          </div>
          )
        : groups.map(group => (
          <div key={group.id} className='bg-white border border-neutral-200 rounded-xl p-6 shadow-sm'>
            <div className='flex items-center justify-between mb-4'>
              <div className='flex items-center gap-3'>
                {group.image_url ? (
                  <img src={group.image_url} alt={group.name} className='w-9 h-9 rounded-lg object-cover flex-shrink-0 border border-neutral-100' />
                ) : (
                  <div className='w-9 h-9 rounded-lg bg-neutral-100 flex items-center justify-center flex-shrink-0'>
                    <svg width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='1.5' className='text-neutral-400'>
                      <path d='M3 6h18M3 12h18M3 18h18' />
                    </svg>
                  </div>
                )}
                <div className='flex items-center gap-2'>
                  <span className='font-display text-[14px] font-bold text-neutral-900'>{group.name}</span>
                  <StatusBadge status={group.status || 'active'} />
                  <span className='text-[11px] text-neutral-400'>{group.services.length} item{group.services.length !== 1 ? 's' : ''}</span>
                </div>
              </div>
              <div className='flex items-center gap-1'>
                <button
                  type='button'
                  onClick={() => openAddItem(group.uuid)}
                  className='h-7 px-2 rounded-md flex items-center gap-1 text-[11px] font-medium text-brand-600 hover:bg-brand-50 transition-colors cursor-pointer bg-transparent border-none'
                >
                  <svg width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2'><line x1='12' y1='5' x2='12' y2='19' /><line x1='5' y1='12' x2='19' y2='12' /></svg>
                  Add Item
                </button>
                <button
                  type='button'
                  onClick={() => openEditGroup(group)}
                  aria-label='Edit category'
                  className='w-7 h-7 rounded-md flex items-center justify-center text-neutral-400 hover:text-brand-600 hover:bg-brand-50 transition-colors cursor-pointer bg-transparent border-none'
                >
                  <svg width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2'><path d='M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7' /><path d='M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z' /></svg>
                </button>
                <button
                  type='button'
                  onClick={() => setDeleteGroupTarget(group)}
                  aria-label='Delete category'
                  className='w-7 h-7 rounded-md flex items-center justify-center text-neutral-400 hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer bg-transparent border-none'
                >
                  <svg width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2'><polyline points='3 6 5 6 21 6' /><path d='M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2' /></svg>
                </button>
              </div>
            </div>
            {group.services.length === 0
              ? (
                <div className='text-center py-6 text-[13px] text-neutral-400'>No items in this category.</div>
                )
              : (
                <div className='grid grid-cols-2 gap-3 max-sm:grid-cols-1'>
                  {group.services.map(service => (
                    <div key={service.id} className='flex items-center gap-3 p-3 bg-neutral-50 rounded-lg border border-neutral-100 group/item'>
                      {service.image && (
                        <img
                          src={service.image}
                          alt={service.name}
                          className='w-12 h-12 rounded-lg object-cover flex-shrink-0'
                        />
                      )}
                      <div className='flex-1 min-w-0'>
                        <div className='flex items-center gap-1.5'>
                          <span className='text-[13px] font-semibold text-neutral-800 truncate'>{service.name}</span>
                          {service.is_featured && (
                            <span className='text-[9px] font-bold uppercase px-1.5 py-[1px] rounded-full bg-amber-100 text-amber-700'>Featured</span>
                          )}
                        </div>
                        {service.description && (
                          <div className='text-[11px] text-neutral-500 truncate mt-0.5'>{service.description}</div>
                        )}
                      </div>
                      <div className='text-[13px] font-semibold text-action flex-shrink-0'>
                        {service.price != null ? `₱${Number(service.price).toLocaleString()}` : '—'}
                      </div>
                      <div className='flex items-center gap-0.5 opacity-0 group-hover/item:opacity-100 transition-opacity'>
                        <button
                          type='button'
                          onClick={() => openEditItem(service, group.uuid)}
                          aria-label='Edit item'
                          className='w-6 h-6 rounded flex items-center justify-center text-neutral-400 hover:text-brand-600 hover:bg-brand-50 transition-colors cursor-pointer bg-transparent border-none'
                        >
                          <svg width='11' height='11' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2'><path d='M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7' /><path d='M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z' /></svg>
                        </button>
                        <button
                          type='button'
                          onClick={() => setDeleteItemTarget(service)}
                          aria-label='Delete item'
                          className='w-6 h-6 rounded flex items-center justify-center text-neutral-400 hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer bg-transparent border-none'
                        >
                          <svg width='11' height='11' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2'><polyline points='3 6 5 6 21 6' /><path d='M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2' /></svg>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
                )}
          </div>
        ))}
    </div>
  )
}

function ReviewsTab ({ merchantId, showToast }) {
  const [reviews, setReviews] = useState([])
  const [loading, setLoading] = useState(true)
  const [replyingTo, setReplyingTo] = useState(null)
  const [replyText, setReplyText] = useState('')
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    if (!merchantId) return
    let cancelled = false
    setLoading(true)
    api.get(ENDPOINTS.storeReviews.list, { params: { 'filter[merchant_id]': merchantId, 'page[size]': 50 } })
      .then(res => {
        if (cancelled) return
        const raw = res?.data || []
        const items = Array.isArray(raw) ? raw : []
        setReviews(items.map(item => item.attributes ? { id: item.id, ...item.attributes } : item))
      })
      .catch(() => { if (!cancelled) setReviews([]) })
      .finally(() => { if (!cancelled) setLoading(false) })
    return () => { cancelled = true }
  }, [merchantId])

  async function handleReply (reviewId) {
    if (!replyText.trim()) return
    setSubmitting(true)
    try {
      await api.post(ENDPOINTS.storeReviews.comment(reviewId), { comment: replyText.trim() })
      showToast({ title: 'Reply posted' })
      setReplyingTo(null)
      setReplyText('')
    } catch (err) {
      showToast({ title: 'Reply failed', description: err.message || 'Could not post reply', variant: 'error' })
    } finally {
      setSubmitting(false)
    }
  }

  function renderStars (rating) {
    return (
      <div className='flex items-center gap-0.5'>
        {[1, 2, 3, 4, 5].map(i => (
          <svg key={i} width='12' height='12' viewBox='0 0 24 24' fill={i <= (rating || 0) ? '#F59E0B' : 'none'} stroke={i <= (rating || 0) ? '#F59E0B' : '#D1D5DB'} strokeWidth='2'>
            <polygon points='12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2' />
          </svg>
        ))}
      </div>
    )
  }

  if (loading) {
    return (
      <div className='bg-white border border-neutral-200 rounded-xl p-6 shadow-sm'>
        <div className='animate-pulse space-y-4'>
          {[1, 2, 3].map(i => (
            <div key={i} className='flex gap-3'>
              <Skeleton height={36} width={36} rounded='rounded-full' />
              <div className='flex-1 space-y-2'>
                <Skeleton height={12} width={120} />
                <Skeleton height={10} width='80%' />
              </div>
            </div>
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className='bg-white border border-neutral-200 rounded-xl p-6 shadow-sm'>
      <div className='flex items-center gap-2 mb-4'>
        <span className='font-display text-[14px] font-semibold text-neutral-900'>Store Reviews</span>
        <span className='text-[11px] font-semibold px-1.5 py-[1px] rounded-full bg-neutral-100 text-neutral-500'>{reviews.length}</span>
      </div>
      {reviews.length === 0 ? (
        <div className='flex flex-col items-center justify-center py-10 text-neutral-400'>
          <svg width='32' height='32' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='1.5'><polygon points='12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2' /></svg>
          <span className='text-[13px] mt-2'>No reviews yet</span>
        </div>
      ) : (
        <div className='space-y-4'>
          {reviews.map(review => (
            <div key={review.id} className='border border-neutral-100 rounded-lg p-4'>
              <div className='flex items-start justify-between gap-3 mb-2'>
                <div className='flex items-center gap-2.5'>
                  <div className='w-8 h-8 rounded-full bg-gradient-to-br from-amber-400 to-amber-600 text-[10px] font-bold text-white flex items-center justify-center font-display flex-shrink-0'>
                    {(review.reviewer_name || review.user_name || '?').split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase()}
                  </div>
                  <div>
                    <div className='text-[13px] font-semibold text-neutral-800'>{review.reviewer_name || review.user_name || 'Anonymous'}</div>
                    <div className='flex items-center gap-2'>
                      {renderStars(review.rating)}
                      <span className='text-[11px] text-neutral-400'>{review.created_at || ''}</span>
                    </div>
                  </div>
                </div>
              </div>
              <p className='text-[13px] text-neutral-700 leading-relaxed'>{review.comment || review.review || review.content || '—'}</p>
              {review.comments && review.comments.length > 0 && (
                <div className='mt-3 pl-4 border-l-2 border-neutral-100 space-y-2'>
                  {review.comments.map((c, idx) => (
                    <div key={idx} className='text-[12px] text-neutral-600'>
                      <span className='font-semibold'>{c.author || 'Admin'}</span>: {c.comment || c.content}
                    </div>
                  ))}
                </div>
              )}
              <div className='mt-3'>
                {replyingTo === review.id ? (
                  <div className='flex gap-2'>
                    <textarea
                      value={replyText}
                      onChange={(e) => setReplyText(e.target.value)}
                      placeholder='Write a reply...'
                      className='flex-1 px-3 py-2 text-[12px] border border-neutral-200 rounded-lg bg-white text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-400 resize-none h-16'
                    />
                    <div className='flex flex-col gap-1'>
                      <Button variant='action' size='sm' loading={submitting} onClick={() => handleReply(review.id)}>Reply</Button>
                      <button type='button' onClick={() => { setReplyingTo(null); setReplyText('') }} className='text-[11px] text-neutral-500 bg-transparent border-none cursor-pointer hover:text-neutral-700'>Cancel</button>
                    </div>
                  </div>
                ) : (
                  <button
                    type='button'
                    onClick={() => setReplyingTo(review.id)}
                    className='text-[12px] text-brand-600 font-medium bg-transparent border-none cursor-pointer hover:text-brand-700'
                  >
                    Reply
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}


function FieldGroup ({ label, value, mono, full }) {
  return (
    <div className={full ? 'col-span-2' : ''}>
      <div className='text-[11px] font-semibold uppercase tracking-[0.5px] text-neutral-400 mb-1'>{label}</div>
      <div className={`text-[14px] text-neutral-900 ${mono ? 'font-mono text-[13px]' : ''}`}>{value || '—'}</div>
    </div>
  )
}

function DetailSkeleton () {
  return (
    <div className='pb-4 animate-pulse'>
      <div className='mb-5'>
        <Skeleton height={14} width={130} />
      </div>
      <div className='flex items-start justify-between mb-7 gap-4'>
        <div className='flex flex-col gap-2'>
          <Skeleton height={26} width={260} rounded='rounded-md' />
          <div className='flex items-center gap-2.5'>
            <Skeleton height={22} width={72} rounded='rounded-full' />
            <Skeleton height={12} width={90} />
            <Skeleton height={12} width={120} />
            <Skeleton height={12} width={100} />
          </div>
        </div>
        <div className='flex items-center gap-2 flex-shrink-0'>
          <Skeleton height={38} width={110} rounded='rounded-md' />
          <Skeleton height={38} width={80} rounded='rounded-md' />
          <Skeleton height={38} width={38} rounded='rounded-md' />
        </div>
      </div>
      <div className='flex gap-2 mb-6'>
        {[1, 2, 3, 4, 5, 6].map(i => (
          <Skeleton key={i} height={34} width={90} rounded='rounded-md' />
        ))}
      </div>
      <div className='bg-white border border-neutral-200 rounded-xl p-6 shadow-sm'>
        <div className='flex items-center justify-between mb-5'>
          <Skeleton height={14} width={160} />
        </div>
        <div className='grid grid-cols-2 gap-4'>
          {[...Array(9)].map((_, i) => (
            <div key={i} className={i === 6 ? 'col-span-2' : ''}>
              <Skeleton height={10} width={100} className='mb-2' />
              <Skeleton height={14} width={i === 6 ? '80%' : 180} />
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export default function MerchantDetailPage () {
  const { slug } = useParams()
  const router = useRouter()
  const { toast, showToast, dismissToast } = useToast()
  const { data: merchant, meta: merchantMeta, isLoading, mutate } = useDetail(ENDPOINTS.merchants.detail, slug, { include: 'generalFilters,businessOrganization,address,lineOfBusiness' })
  const { permissions, isHydrated } = useAuthStore()
  const canEdit = !isHydrated || permissions.includes('merchant.update')
  const canDelete = !isHydrated || permissions.includes('merchant.delete')
  const canToggle = !isHydrated || permissions.includes('merchant.update')
  const canApprove = !isHydrated || permissions.includes('merchant.storeApproval')

  const [activeTab, setActiveTab] = useQueryState('tab', parseAsString.withDefault('overview'))

  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [showStatusModal, setShowStatusModal] = useState(false)
  const [showApprovalModal, setShowApprovalModal] = useState(false)
  const [approvalAction, setApprovalAction] = useState(null)
  const [approvalRemarks, setApprovalRemarks] = useState('')
  const [deleteLoading, setDeleteLoading] = useState(false)
  const [statusLoading, setStatusLoading] = useState(false)
  const [approvalLoading, setApprovalLoading] = useState(false)

  const visibleTabs = useMemo(() => {
    if (!isHydrated) return TAB_DEFINITIONS
    return TAB_DEFINITIONS.filter(tab => {
      if (!tab.permission) return true
      return permissions.includes(tab.permission)
    })
  }, [permissions, isHydrated])

  async function handleToggleStatus () {
    setStatusLoading(true)
    try {
      await api.post(ENDPOINTS.merchants.toggleActive(slug))
      await mutate()
      showToast({ title: 'Status updated', description: `Merchant is now ${merchant?.is_active ? 'inactive' : 'active'}` })
    } catch (err) {
      const errorMsg = err.errors
        ? Object.values(err.errors).flat()[0]
        : err.message
      showToast({ title: 'Status update failed', description: errorMsg || 'Something went wrong', variant: 'error' })
    } finally {
      setStatusLoading(false)
      setShowStatusModal(false)
    }
  }

  async function handleApproval () {
    if (!approvalAction) return
    setApprovalLoading(true)
    try {
      await api.put(ENDPOINTS.merchants.storeUpdateStatus(slug), {
        status: approvalAction,
        remarks: approvalRemarks || undefined
      })
      await mutate()
      showToast({ title: `Merchant ${approvalAction}`, description: `Merchant has been ${approvalAction} successfully` })
    } catch (err) {
      showToast({ title: 'Approval failed', description: err.message || 'Something went wrong', variant: 'error' })
    } finally {
      setApprovalLoading(false)
      setShowApprovalModal(false)
      setApprovalAction(null)
      setApprovalRemarks('')
    }
  }

  async function handleDelete () {
    setDeleteLoading(true)
    try {
      await api.delete(ENDPOINTS.merchants.delete(slug))
      showToast({ title: 'Merchant deleted', description: `${merchant?.name} has been removed` })
      setTimeout(() => router.push('/merchants'), 800)
    } catch (err) {
      showToast({ title: 'Delete failed', description: err.message || 'Something went wrong', variant: 'error' })
      setDeleteLoading(false)
      setShowDeleteModal(false)
    }
  }

  return (
    <AppLayout breadcrumbs={['Operations', 'Merchants', 'Merchant Detail']}>
      <Toast toast={toast} onDismiss={dismissToast} />
      <Modal
        open={showDeleteModal}
        variant='delete'
        title='Archive Merchant?'
        message={<span>Are you sure you want to archive <strong>{merchant?.name}</strong>? The merchant will be soft-deleted and can be restored later.</span>}
        consequences={['Merchant will be archived and hidden from active lists', 'Merchant portal access will be suspended', 'Can be restored by an administrator']}
        onClose={() => setShowDeleteModal(false)}
        onConfirm={handleDelete}
        isLoading={deleteLoading}
      />
      <Modal
        open={showStatusModal}
        variant='confirm'
        title={merchant?.is_active ? 'Deactivate Merchant?' : 'Activate Merchant?'}
        message={<span>Are you sure you want to {merchant?.is_active ? 'deactivate' : 'activate'} <strong>{merchant?.name}</strong>? {merchant?.is_active ? 'The merchant will lose access to their portal and all stores will be hidden.' : 'The merchant will regain access to their portal and stores will become visible.'}</span>}
        confirmLabel={merchant?.is_active ? 'Deactivate' : 'Activate'}
        confirmColor={merchant?.is_active ? 'amber' : 'brand'}
        onClose={() => setShowStatusModal(false)}
        onConfirm={handleToggleStatus}
        isLoading={statusLoading}
      />
      <Modal
        open={showApprovalModal}
        variant={approvalAction === 'rejected' ? 'delete' : 'confirm'}
        title={approvalAction === 'approved' ? 'Approve Merchant?' : 'Reject Merchant?'}
        message={
          <div>
            <p className='mb-3'>Are you sure you want to {approvalAction === 'approved' ? 'approve' : 'reject'} <strong>{merchant?.name}</strong>?</p>
            <label className='block text-[12px] font-medium text-neutral-600 mb-1'>Remarks (optional)</label>
            <textarea
              value={approvalRemarks}
              onChange={(e) => setApprovalRemarks(e.target.value)}
              placeholder='Add remarks...'
              className='w-full h-20 px-3 py-2 text-[13px] bg-white border border-neutral-200 rounded-lg text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-400 resize-none'
            />
          </div>
        }
        confirmLabel={approvalAction === 'approved' ? 'Approve' : 'Reject'}
        confirmColor={approvalAction === 'approved' ? 'brand' : 'red'}
        onClose={() => { setShowApprovalModal(false); setApprovalAction(null); setApprovalRemarks('') }}
        onConfirm={handleApproval}
        isLoading={approvalLoading}
      />

      {isLoading ? <DetailSkeleton /> : !merchant ? (
        <div className='pb-4'>
          <button
            type='button'
            onClick={() => router.push('/merchants')}
            className='inline-flex items-center gap-1.5 text-brand-600 text-[13px] font-semibold no-underline mb-5 transition-opacity hover:opacity-75 cursor-pointer bg-transparent border-none p-0'
          >
            <svg width='14' height='14' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2.5'><polyline points='15 18 9 12 15 6' /></svg>
            Back to Merchants
          </button>
          <div className='flex flex-col items-center justify-center py-20'>
            <svg width='48' height='48' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='1.5' className='text-neutral-300 mb-4'>
              <circle cx='12' cy='12' r='10' /><line x1='12' y1='8' x2='12' y2='12' /><line x1='12' y1='16' x2='12.01' y2='16' />
            </svg>
            <h2 className='text-[18px] font-semibold text-neutral-700 mb-2'>Merchant not found</h2>
            <p className='text-[13px] text-neutral-500 mb-6'>The merchant you are looking for does not exist or has been removed.</p>
            <button
              type='button'
              onClick={() => router.push('/merchants')}
              className='px-4 py-2 text-[13px] font-semibold text-white bg-brand-500 rounded-lg hover:bg-brand-600 transition-colors cursor-pointer border-none'
            >
              Go to Merchant List
            </button>
          </div>
        </div>
      ) : (
        <div className='pb-4'>
          <button
            type='button'
            onClick={() => router.push('/merchants')}
            className='inline-flex items-center gap-1.5 text-brand-600 text-[13px] font-semibold no-underline mb-5 transition-opacity hover:opacity-75 cursor-pointer bg-transparent border-none p-0'
          >
            <svg width='14' height='14' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2.5'><polyline points='15 18 9 12 15 6' /></svg>
            Back to Merchants
          </button>

          <div className='flex items-start justify-between mb-7 gap-4'>
            <div className='flex items-start gap-4'>
              {(() => {
                const logoSrc = (merchantMeta?.media?.logo || merchant?.business_organization_logo || '').trim()
                return logoSrc ? (
                  <img
                    src={logoSrc}
                    alt={merchant?.name}
                    className='w-14 h-14 rounded-xl object-cover border border-neutral-200 flex-shrink-0'
                  />
                ) : (
                  <div className='w-14 h-14 rounded-xl bg-brand-50 border border-neutral-200 flex items-center justify-center flex-shrink-0'>
                    <span className='text-[18px] font-bold text-brand-600'>{(merchant?.name || '?').charAt(0).toUpperCase()}</span>
                  </div>
                )
              })()}
              <div className='flex flex-col gap-2'>
                <h1 className='font-display text-[26px] font-bold text-neutral-900 leading-tight'>{merchant?.name ?? '—'}</h1>
                <div className='flex items-center gap-2.5 flex-wrap'>
                  <StatusBadge status={merchant?.status ?? 'inactive'} />
                  <span className='text-[12px] text-neutral-500'>ID: {merchant?.code ?? '—'}</span>
                  <span className='text-neutral-300 text-[12px]'>·</span>
                  <span className='text-[12px] text-neutral-500'>Registered {merchant?.created_at ? new Date(merchant.created_at).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' }) : '—'}</span>
                  <span className='text-neutral-300 text-[12px]'>·</span>
                  <span className='text-[12px] text-neutral-500'>{merchant?.line_of_business_name ?? '—'}</span>
                </div>
              </div>
            </div>
            <div className='flex items-center gap-2 flex-shrink-0'>
              {canApprove && (merchant?.status === 'pending' || merchant?.status === 'for approval') && (
                <>
                  <Button
                    variant='action'
                    loading={approvalLoading}
                    onClick={() => { setApprovalAction('approved'); setShowApprovalModal(true) }}
                    icon={<svg width='13' height='13' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2'><polyline points='20 6 9 17 4 12' /></svg>}
                  >
                    Approve
                  </Button>
                  <Button
                    variant='outline'
                    loading={approvalLoading}
                    onClick={() => { setApprovalAction('rejected'); setShowApprovalModal(true) }}
                    className='border-red-200 text-red-600 hover:bg-red-50'
                    icon={<svg width='13' height='13' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2'><line x1='18' y1='6' x2='6' y2='18' /><line x1='6' y1='6' x2='18' y2='18' /></svg>}
                  >
                    Reject
                  </Button>
                </>
              )}
              {canToggle && (
                <Button
                  variant='outline'
                  loading={statusLoading}
                  onClick={() => setShowStatusModal(true)}
                  icon={<svg width='13' height='13' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2' strokeLinecap='round' strokeLinejoin='round'><circle cx='12' cy='12' r='10' /><line x1='12' y1='8' x2='12' y2='12' /><line x1='12' y1='16' x2='12.01' y2='16' /></svg>}
                >
                  {merchant?.is_active ? 'Deactivate' : 'Activate'}
                </Button>
              )}
              {canEdit && (
                <Button
                  variant='action'
                  onClick={() => router.push(`/merchants/${slug}/edit`)}
                  icon={<svg width='13' height='13' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2' strokeLinecap='round' strokeLinejoin='round'><path d='M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7' /><path d='M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z' /></svg>}
                >
                  Edit
                </Button>
              )}
              {canDelete && (
                <button
                  type='button'
                  onClick={() => setShowDeleteModal(true)}
                  aria-label='Delete merchant'
                  className='h-[38px] w-[38px] rounded-md border-[1.5px] border-red-200 bg-transparent flex items-center justify-center cursor-pointer hover:bg-red-50 hover:border-red-300 transition-colors'
                >
                  <svg width='15' height='15' viewBox='0 0 24 24' fill='none' stroke='#EF4444' strokeWidth='2' strokeLinecap='round' strokeLinejoin='round'>
                    <polyline points='3 6 5 6 21 6' />
                    <path d='M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2' />
                  </svg>
                </button>
              )}
            </div>
          </div>

          <div className='flex gap-0.5 bg-neutral-100 rounded-lg p-[3px] mb-6 overflow-x-auto'>
            {visibleTabs.map(tab => (
              <button
                key={tab.key}
                type='button'
                onClick={() => setActiveTab(tab.key)}
                className={`flex items-center gap-1.5 px-4 py-[7px] rounded-md text-[13px] font-medium transition-all cursor-pointer whitespace-nowrap border-none ${activeTab === tab.key ? 'bg-white text-neutral-800 font-semibold shadow-sm' : 'bg-transparent text-neutral-600 hover:text-neutral-700'}`}
              >
                {tab.icon}
                {tab.label}
              </button>
            ))}
          </div>

          {activeTab === 'overview' && (
            <div className='bg-white border border-neutral-200 rounded-xl p-6 shadow-sm'>
              <div className='flex items-center justify-between mb-5'>
                <span className='font-display text-[14px] font-semibold text-neutral-900'>Business Information</span>
              </div>
              <div className='grid grid-cols-2 gap-4'>
                <FieldGroup label='Business Name' value={merchant?.name} />
                <FieldGroup label='Registration Number' value={merchant?.registration_no} mono />
                <FieldGroup label='Line of Business' value={merchant?.line_of_business_name} />
                <div>
                  <div className='text-[12px] font-medium text-neutral-500 mb-1.5'>Business Organization</div>
                  <div
                    className='flex items-center gap-2.5 cursor-pointer hover:opacity-75 transition-opacity'
                    onClick={() => {
                      const uuid = merchant?.businessOrganization?.uuid || merchant?.business_organization_uuid
                      if (uuid) router.push(`/business/${uuid}`)
                    }}
                  >
                    {merchant?.businessOrganization?.logo_url ? (
                      <img
                        src={merchant.businessOrganization.logo_url}
                        alt={merchant?.business_organization_name || 'Organization'}
                        className='w-8 h-8 rounded-md object-cover border border-neutral-200 flex-shrink-0'
                      />
                    ) : merchant?.business_organization_name && merchant.business_organization_name !== '—' ? (
                      <div className='w-8 h-8 rounded-md bg-gradient-to-br from-brand-200 to-brand-400 flex items-center justify-center font-display font-bold text-[11px] text-brand-700 flex-shrink-0'>
                        {(merchant.business_organization_name ?? '').split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)}
                      </div>
                    ) : null}
                    <span className='text-[13px] text-brand-600 font-medium hover:underline'>{merchant?.business_organization_name || '—'}</span>
                  </div>
                </div>
                <FieldGroup label='Branch' value={merchant?.branch} />
                <FieldGroup label='TIN Number' value={merchant?.tin_number} mono />
                <FieldGroup label='Store Code' value={merchant?.code} mono />
                <FieldGroup label='Description' value={merchant?.description} full />
                <FieldGroup label='Store Link' value={merchant?.store_link} />
                <FieldGroup label='URL Slug' value={merchant?.slug} mono />
                {merchant?.generalFilters?.length > 0 && (
                  <div className='col-span-2 pt-2'>
                    <div className='text-[12px] font-medium text-neutral-500 mb-2'>General Filters</div>
                    <div className='flex flex-wrap gap-2'>
                      {merchant.generalFilters.map((filter) => (
                        <span key={filter.id} className='inline-flex items-center px-2.5 py-1 rounded-full text-[12px] font-medium bg-brand-50 text-brand-700 border border-brand-200'>
                          {filter.name}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === 'menu' && merchant?.uuid && (
            <MenuSection merchantUuid={merchant.uuid} lobId={merchant.line_of_business} showToast={showToast} />
          )}

          {activeTab === 'gallery' && merchant?.uuid && (
            <GallerySection merchantUuid={merchant.uuid} showToast={showToast} />
          )}

          {activeTab === 'reviews' && merchant?.id && (
            <ReviewsTab merchantId={merchant.id} showToast={showToast} />
          )}

          {activeTab === 'activity' && merchant?.id && (
            <div className='bg-surface-base rounded-lg border border-neutral-200 p-5'>
              <h2 className='text-[15px] font-semibold text-neutral-800 mb-4'>Activity History</h2>
              <ActivityTimeline modelType='merchant' modelId={merchant.id} />
            </div>
          )}

        </div>
      )}
    </AppLayout>
  )
}

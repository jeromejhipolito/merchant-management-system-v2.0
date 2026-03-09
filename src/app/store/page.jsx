'use client'

import { useState } from 'react'
import { useSearchParams } from 'next/navigation'
import TabGroup from '@/components/ui/TabGroup'
import PhotoGallery from '@/components/ui/PhotoGallery'
import BusinessHoursBuilder from '@/components/ui/BusinessHoursBuilder'
import PaymentMethodToggles from '@/components/ui/PaymentMethodToggles'
import PageHeader from '@/components/ui/PageHeader'
import PageSkeleton from '@/components/ui/PageSkeleton'
import Button from '@/components/ui/Button'
import FormField from '@/components/ui/FormField'
import Input from '@/components/ui/Input'
import StatusBadge from '@/components/ui/StatusBadge'
import useStoreDetail from '@/hooks/useStoreDetail'
import useAuthStore from '@/stores/authStore'

function StoreSettingsTab ({ store, onUpdate, isUpdating }) {
  const [businessHours, setBusinessHours] = useState(store?.business_hours || {})
  const [paymentMethods, setPaymentMethods] = useState(store?.payment_methods || [])

  return (
    <div className='space-y-6'>
      <div className='bg-white rounded-xl border border-neutral-200 p-5'>
        <div className='text-[13px] font-semibold text-neutral-500 uppercase tracking-wide mb-4'>Store Information</div>
        <div className='grid grid-cols-2 gap-4 max-sm:grid-cols-1'>
          <div>
            <div className='text-[11px] font-semibold text-neutral-400 uppercase tracking-wide mb-1'>Store Name</div>
            <div className='text-[14px] font-semibold text-neutral-900'>{store?.name || '—'}</div>
          </div>
          <div>
            <div className='text-[11px] font-semibold text-neutral-400 uppercase tracking-wide mb-1'>Status</div>
            <StatusBadge status={store?.status || 'active'} />
          </div>
          <div>
            <div className='text-[11px] font-semibold text-neutral-400 uppercase tracking-wide mb-1'>Phone</div>
            <div className='text-[14px] text-neutral-700'>{store?.phone || '—'}</div>
          </div>
          <div>
            <div className='text-[11px] font-semibold text-neutral-400 uppercase tracking-wide mb-1'>Email</div>
            <div className='text-[14px] text-neutral-700'>{store?.email || '—'}</div>
          </div>
        </div>
      </div>

      <div className='bg-white rounded-xl border border-neutral-200 p-5'>
        <div className='text-[13px] font-semibold text-neutral-500 uppercase tracking-wide mb-4'>Business Hours</div>
        <BusinessHoursBuilder
          value={businessHours}
          onChange={setBusinessHours}
          mode='display'
        />
      </div>

      <div className='bg-white rounded-xl border border-neutral-200 p-5'>
        <div className='text-[13px] font-semibold text-neutral-500 uppercase tracking-wide mb-4'>Payment Methods</div>
        <PaymentMethodToggles
          value={paymentMethods}
          mode='display'
        />
      </div>
    </div>
  )
}

function ServicesTab ({ store }) {
  const groups = store?.services_groups || []

  if (!groups.length) {
    return (
      <div className='text-center py-12 text-[13px] text-neutral-400'>
        No services configured for this store.
      </div>
    )
  }

  return (
    <div className='space-y-4'>
      {groups.map((group, i) => (
        <div key={i} className='bg-white rounded-xl border border-neutral-200 p-5'>
          <div className='text-[14px] font-bold text-neutral-900 mb-3'>{group.name}</div>
          <div className='grid grid-cols-2 gap-3 max-sm:grid-cols-1'>
            {(group.services || []).map((service, j) => (
              <div key={j} className='flex items-center justify-between p-3 bg-neutral-50 rounded-lg'>
                <span className='text-[13px] font-semibold text-neutral-700'>{service.name}</span>
                <span className='text-[12px] text-neutral-500'>₱{service.price?.toLocaleString()}</span>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}

export default function StorePage () {
  const { user } = useAuthStore()
  const storeId = user?.store_id

  const { store, gallery, isLoading, isUpdating, updateStore } = useStoreDetail(storeId)

  if (isLoading) return <PageSkeleton />

  const galleryByCategory = gallery || {}

  const tabs = [
    {
      key: 'settings',
      label: 'Store Settings',
      content: <StoreSettingsTab store={store} onUpdate={updateStore} isUpdating={isUpdating} />
    },
    {
      key: 'gallery',
      label: 'Photos',
      content: (
        <PhotoGallery
          photos={galleryByCategory}
          mode='display'
        />
      )
    },
    {
      key: 'services',
      label: 'Services',
      content: <ServicesTab store={store} />
    },
  ]

  return (
    <div className='p-6'>
      <PageHeader
        title={store?.name || 'My Store'}
        subtitle={store?.address || 'Store details and configuration'}
      >
        <Button
          variant='outline'
          icon={
            <svg width='14' height='14' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2'>
              <path d='M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7' />
              <path d='M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z' />
            </svg>
          }
        >
          Edit Store
        </Button>
      </PageHeader>

      <TabGroup tabs={tabs} defaultTab='settings' />
    </div>
  )
}

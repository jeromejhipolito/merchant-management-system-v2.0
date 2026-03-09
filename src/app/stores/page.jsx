'use client'

import Link from 'next/link'
import PageHeader from '@/components/ui/PageHeader'
import KPIStrip from '@/components/ui/KPIStrip'
import StoreCard from '@/components/ui/StoreCard'
import PageSkeleton from '@/components/ui/PageSkeleton'
import EmptyState from '@/components/ui/EmptyState'
import Button from '@/components/ui/Button'
import useMerchantStores from '@/hooks/useMerchantStores'

export default function StoresPage () {
  const { stores, total, active, pending, isLoading } = useMerchantStores()

  if (isLoading) return <PageSkeleton />

  const kpiItems = [
    {
      label: 'Total Stores',
      value: total,
      color: 'brand',
      icon: <><path d='M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z' /><polyline points='9 22 9 12 15 12 15 22' /></>
    },
    {
      label: 'Active',
      value: active,
      color: 'green',
      icon: <><path d='M22 11.08V12a10 10 0 1 1-5.93-9.14' /><polyline points='22 4 12 14.01 9 11.01' /></>
    },
    {
      label: 'Pending Review',
      value: pending,
      color: 'amber',
      icon: <><circle cx='12' cy='12' r='10' /><polyline points='12 6 12 12 16 14' /></>
    },
    {
      label: 'Avg. Rating',
      value: stores.length
        ? (stores.reduce((s, st) => s + (st.rating || 0), 0) / stores.length).toFixed(1)
        : '—',
      color: 'blue',
      icon: <polygon points='12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2' />
    },
  ]

  return (
    <div className='p-6'>
      <PageHeader title='My Stores' subtitle='Manage your store locations and settings'>
        <Button
          icon={
            <svg width='14' height='14' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2.5'>
              <line x1='12' y1='5' x2='12' y2='19' />
              <line x1='5' y1='12' x2='19' y2='12' />
            </svg>
          }
          onClick={() => {}}
        >
          Add Store
        </Button>
      </PageHeader>

      <KPIStrip items={kpiItems} />

      {stores.length === 0 ? (
        <EmptyState
          title='No stores yet'
          description='Add your first store location to start managing your business on B-Ticket.'
          action={<Button>Add Your First Store</Button>}
        />
      ) : (
        <div className='grid grid-cols-3 gap-4 max-lg:grid-cols-2 max-sm:grid-cols-1'>
          {stores.map((store) => (
            <StoreCard key={store.id} store={store} />
          ))}
        </div>
      )}
    </div>
  )
}

'use client'

import useSWR from 'swr'
import api from '@/lib/api'
import { ENDPOINTS } from '@/lib/endpoints'

export default function useMerchantStores () {
  const { data, isLoading, mutate } = useSWR(
    ENDPOINTS.merchants.list,
    (url) => api.get(url).then(r => r.data)
  )

  const stores = Array.isArray(data) ? data : (data?.data || [])
  const total = stores.length
  const active = stores.filter(s => s.status === 'active').length
  const pending = stores.filter(s => s.status === 'pending').length

  return {
    stores,
    total,
    active,
    pending,
    isLoading,
    mutate,
  }
}

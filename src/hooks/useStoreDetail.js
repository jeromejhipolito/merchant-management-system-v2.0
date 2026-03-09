'use client'

import { useState } from 'react'
import useSWR from 'swr'
import api from '@/lib/api'
import { ENDPOINTS } from '@/lib/endpoints'

export default function useStoreDetail (storeId) {
  const [isUpdating, setIsUpdating] = useState(false)
  const [error, setError] = useState(null)

  const { data: store, isLoading, mutate } = useSWR(
    storeId ? ENDPOINTS.merchants.storeInfo(storeId) : null,
    (url) => api.get(url).then(r => r.data)
  )

  const { data: gallery } = useSWR(
    storeId ? ENDPOINTS.merchants.gallery(storeId, 'all') : null,
    (url) => api.get(url).then(r => r.data)
  )

  async function updateStore (data) {
    if (!storeId) return
    setIsUpdating(true)
    setError(null)
    try {
      await api.put(ENDPOINTS.merchants.detail(storeId), data)
      await mutate()
      return true
    } catch (err) {
      setError(err.message || 'Failed to update store')
      return false
    } finally {
      setIsUpdating(false)
    }
  }

  return {
    store,
    gallery,
    isLoading,
    isUpdating,
    error,
    updateStore,
    mutate,
  }
}

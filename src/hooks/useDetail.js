'use client'

import useSWR from 'swr'
import { useCallback } from 'react'

export default function useDetail (endpointFn, id, { enabled = true } = {}) {
  const url = id && enabled ? endpointFn(id) : null

  const { data, error, isLoading, mutate } = useSWR(url)

  const refresh = useCallback(() => mutate(), [mutate])

  const raw = data?.data || null
  const normalized = Array.isArray(raw) ? raw[0] : raw

  return {
    data: normalized || null,
    isLoading,
    error,
    refresh,
    mutate
  }
}

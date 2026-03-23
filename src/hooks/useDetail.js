'use client'

import useSWR from 'swr'
import { useCallback } from 'react'

export default function useDetail (endpointFn, id, { enabled = true, include } = {}) {
  const base = id && enabled ? endpointFn(id) : null
  const url = base && include ? `${base}?include=${include}` : base

  const { data, error, isLoading, mutate } = useSWR(url)

  const refresh = useCallback(() => mutate(), [mutate])

  const raw = data?.data || null
  const normalized = Array.isArray(raw) ? raw[0] : raw
  const meta = normalized?.meta || data?.meta || null

  return {
    data: normalized || null,
    meta,
    isLoading,
    error,
    refresh,
    mutate
  }
}

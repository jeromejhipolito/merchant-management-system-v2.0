'use client'

import useSWR from 'swr'
import { useCallback, useMemo } from 'react'

const EMPTY_ARRAY = []

export default function useList (endpoint, { params = {}, enabled = true } = {}) {
  const paramsKey = JSON.stringify(params)
  const query = useMemo(() => {
    const searchParams = new URLSearchParams()
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        const paramKey = key === 'page' ? 'page[number]' : key
        searchParams.set(paramKey, value)
      }
    })
    const qs = searchParams.toString()
    return qs ? `${endpoint}?${qs}` : endpoint
  }, [endpoint, paramsKey]) // eslint-disable-line react-hooks/exhaustive-deps

  const { data, error, isLoading, isValidating, mutate } = useSWR(
    enabled ? query : null
  )

  const refresh = useCallback(() => mutate(), [mutate])

  const items = data?.data ?? EMPTY_ARRAY
  const meta = data?.meta ?? null

  return {
    data: items,
    meta,
    isLoading,
    isValidating,
    error,
    refresh,
    mutate
  }
}

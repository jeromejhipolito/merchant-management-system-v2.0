'use client'

import useSWR from 'swr'
import { useCallback, useMemo, useRef } from 'react'

const EMPTY_ARRAY = []
const loadedEndpoints = new Set()

export default function useList (endpoint, { params = {}, enabled = true } = {}) {
  const paramsKey = JSON.stringify(params)
  const query = useMemo(() => {
    const searchParams = new URLSearchParams()
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        const paramKey = key === 'page' ? 'page[number]' : key === 'per_page' ? 'page[size]' : key
        searchParams.set(paramKey, value)
      }
    })
    const qs = searchParams.toString()
    return qs ? `${endpoint}?${qs}` : endpoint
  }, [endpoint, paramsKey]) // eslint-disable-line react-hooks/exhaustive-deps

  const { data, error, isLoading, isValidating, mutate } = useSWR(
    enabled ? query : null,
    { keepPreviousData: true }
  )

  const refresh = useCallback(() => mutate(), [mutate])

  if (data) loadedEndpoints.add(endpoint)
  const everLoaded = loadedEndpoints.has(endpoint)

  const items = data?.data ?? EMPTY_ARRAY
  const meta = data?.meta ?? null

  return {
    data: items,
    meta,
    isLoading,
    isFirstLoad: !everLoaded && isLoading,
    isValidating,
    error,
    refresh,
    mutate
  }
}

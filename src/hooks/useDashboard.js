'use client'

import { useState } from 'react'
import useSWR from 'swr'
import api from '@/lib/api'
import { ENDPOINTS } from '@/lib/endpoints'

export default function useDashboard () {
  const [revenueTab, setRevenueTab] = useState('M')

  const { data: stats, isLoading: isLoadingStats } = useSWR(
    ENDPOINTS.dashboard.statistics,
    (url) => api.get(url).then(r => r.data?.statistics ?? r.data).catch(() => null)
  )

  const { data: timeSeries, isLoading: isLoadingTimeSeries } = useSWR(
    ENDPOINTS.dashboard.timeSeries(revenueTab),
    (url) => api.get(url).then(r => r.data?.data ?? []).catch(() => [])
  )

  const { data: actionQueue } = useSWR(
    ENDPOINTS.dashboard.actionQueue,
    (url) => api.get(url).then(r => r.data?.data ?? []).catch(() => [])
  )

  const { data: distribution } = useSWR(
    ENDPOINTS.dashboard.distribution,
    (url) => api.get(url).then(r => r.data?.data ?? []).catch(() => [])
  )

  const { data: activityFeed } = useSWR(
    ENDPOINTS.dashboard.activity,
    (url) => api.get(url).then(r => r.data?.data ?? []).catch(() => [])
  )

  return {
    stats,
    timeSeries: Array.isArray(timeSeries) ? timeSeries : [],
    actionQueue: Array.isArray(actionQueue) ? actionQueue : [],
    distribution: Array.isArray(distribution) ? distribution : [],
    activityFeed: Array.isArray(activityFeed) ? activityFeed : [],
    revenueTab,
    setRevenueTab,
    isLoading: isLoadingStats || isLoadingTimeSeries,
  }
}

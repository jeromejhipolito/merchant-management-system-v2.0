'use client'

import useSWR from 'swr'
import api from '@/lib/api'
import { ENDPOINTS } from '@/lib/endpoints'

export default function useMerchantDashboard () {
  const { data: stats, isLoading: isLoadingStats } = useSWR(
    ENDPOINTS.dashboard.merchantStats,
    (url) => api.get(url).then(r => r.data?.statistics ?? r.data).catch(() => null)
  )

  const { data: calendarEvents, mutate: mutateCalendar } = useSWR(
    ENDPOINTS.dashboard.merchantCalendar,
    (url) => api.get(url).then(r => r.data?.data ?? []).catch(() => [])
  )

  async function createCalendarEvent (eventData) {
    try {
      await api.post(ENDPOINTS.dashboard.merchantCalendar, eventData)
      await mutateCalendar()
      return true
    } catch {
      return false
    }
  }

  return {
    stats,
    calendarEvents: Array.isArray(calendarEvents) ? calendarEvents : [],
    createCalendarEvent,
    isLoading: isLoadingStats,
  }
}

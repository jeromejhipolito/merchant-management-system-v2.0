'use client'

import { useState } from 'react'
import useSWR from 'swr'
import api from '@/lib/api'
import { ENDPOINTS } from '@/lib/endpoints'

export default function useSubscriberDetail (subscriberId) {
  const [isProcessing, setIsProcessing] = useState(false)
  const [error, setError] = useState(null)

  const { data: subscriber, isLoading, mutate } = useSWR(
    subscriberId ? ENDPOINTS.customers.detail(subscriberId) : null,
    (url) => api.get(url).then(r => r.data)
  )

  const { data: subscriptions } = useSWR(
    subscriberId ? ENDPOINTS.customers.subscriptionByCustomer(subscriberId) : null,
    (url) => api.get(url).then(r => r.data).catch(() => [])
  )

  const { data: activity } = useSWR(
    subscriberId ? ENDPOINTS.customers.activity(subscriberId) : null,
    (url) => api.get(url).then(r => r.data?.data ?? []).catch(() => [])
  )

  const { data: preferences } = useSWR(
    subscriberId ? ENDPOINTS.customers.preferences(subscriberId) : null,
    (url) => api.get(url).then(r => r.data?.data ?? null).catch(() => null)
  )

  async function suspend (reason) {
    setIsProcessing(true)
    setError(null)
    try {
      await api.post(ENDPOINTS.customers.suspend(subscriberId), { reason })
      await mutate()
      return true
    } catch (err) {
      setError(err.message || 'Failed to suspend')
      return false
    } finally {
      setIsProcessing(false)
    }
  }

  async function sendReminder () {
    setIsProcessing(true)
    setError(null)
    try {
      await api.post(ENDPOINTS.customers.remind(subscriberId))
      return true
    } catch (err) {
      setError(err.message || 'Failed to send reminder')
      return false
    } finally {
      setIsProcessing(false)
    }
  }

  return {
    subscriber,
    subscriptions: Array.isArray(subscriptions) ? subscriptions : [],
    activity: Array.isArray(activity) ? activity : [],
    preferences,
    isLoading,
    isProcessing,
    error,
    suspend,
    sendReminder,
    mutate,
  }
}

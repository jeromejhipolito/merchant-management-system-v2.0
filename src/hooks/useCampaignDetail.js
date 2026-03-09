'use client'

import { useState } from 'react'
import useSWR from 'swr'
import api from '@/lib/api'
import { ENDPOINTS } from '@/lib/endpoints'

export default function useCampaignDetail (campaignId) {
  const [isProcessing, setIsProcessing] = useState(false)
  const [error, setError] = useState(null)

  const { data: campaign, isLoading, mutate } = useSWR(
    campaignId ? ENDPOINTS.campaigns.detail(campaignId) : null,
    (url) => api.get(url).then(r => r.data)
  )

  const { data: timeSeries } = useSWR(
    campaignId ? ENDPOINTS.campaigns.performance(campaignId) : null,
    (url) => api.get(url).then(r => r.data).catch(() => [])
  )

  async function publish () {
    setIsProcessing(true)
    setError(null)
    try {
      await api.post(ENDPOINTS.campaigns.publish(campaignId))
      await mutate()
      return true
    } catch (err) {
      setError(err.message || 'Failed to publish')
      return false
    } finally {
      setIsProcessing(false)
    }
  }

  async function unpublish () {
    setIsProcessing(true)
    setError(null)
    try {
      await api.post(ENDPOINTS.campaigns.unpublish(campaignId))
      await mutate()
      return true
    } catch (err) {
      setError(err.message || 'Failed to unpublish')
      return false
    } finally {
      setIsProcessing(false)
    }
  }

  return {
    campaign,
    timeSeries: Array.isArray(timeSeries) ? timeSeries : [],
    isLoading,
    isProcessing,
    error,
    publish,
    unpublish,
    mutate,
  }
}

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
    (url) => api.get(url).then(r => r.data?.data || r.data)
  )

  const { data: timeSeries } = useSWR(
    campaignId ? ENDPOINTS.campaigns.performance(campaignId) : null,
    (url) => api.get(url).then(r => r.data).catch(() => [])
  )

  async function update (data) {
    setIsProcessing(true)
    setError(null)
    try {
      const response = await api.put(ENDPOINTS.campaigns.update(campaignId), data)
      await mutate()
      return response
    } catch (err) {
      setError(err.message || 'Failed to update')
      throw err
    } finally {
      setIsProcessing(false)
    }
  }

  async function destroy () {
    setIsProcessing(true)
    setError(null)
    try {
      await api.delete(ENDPOINTS.campaigns.destroy(campaignId))
      return true
    } catch (err) {
      setError(err.message || 'Failed to delete')
      throw err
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
    update,
    destroy,
    mutate,
  }
}

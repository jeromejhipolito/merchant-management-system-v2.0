'use client'

import { useState } from 'react'
import useSWR from 'swr'
import api from '@/lib/api'
import { ENDPOINTS } from '@/lib/endpoints'

export default function useCampaignDetail (campaignId) {
  const [isProcessing, setIsProcessing] = useState(false)
  const [error, setError] = useState(null)

  const { data: rawData, isLoading, mutate } = useSWR(
    campaignId ? ENDPOINTS.campaigns.detail(campaignId) : null,
    (url) => api.get(url).then(r => r.data)
  )

  const campaign = rawData?.data || rawData
  const media = rawData?.data?.meta?.media || rawData?.meta?.media || null

  const campaignStatus = campaign?.attributes?.status || campaign?.status
  const shouldFetchPerformance = campaignId && ['active', 'completed'].includes(campaignStatus)
  const { data: timeSeries } = useSWR(
    shouldFetchPerformance ? ENDPOINTS.campaigns.performance(campaignId) : null,
    (url) => api.get(url).then(r => r.data).catch(() => [])
  )

  async function doAction (fn) {
    setIsProcessing(true)
    setError(null)
    try {
      const response = await fn()
      await mutate()
      return response
    } catch (err) {
      setError(err.message || 'Action failed')
      throw err
    } finally {
      setIsProcessing(false)
    }
  }

  async function update (data) {
    return doAction(() => api.put(ENDPOINTS.campaigns.update(campaignId), data))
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

  async function publish () {
    return doAction(() => api.post(ENDPOINTS.campaigns.publish(campaignId)))
  }

  async function unpublish () {
    return doAction(() => api.post(ENDPOINTS.campaigns.unpublish(campaignId)))
  }

  async function sync () {
    return doAction(() => api.post(ENDPOINTS.campaigns.sync(campaignId)))
  }

  return {
    campaign,
    media,
    timeSeries: Array.isArray(timeSeries) ? timeSeries : [],
    isLoading,
    isProcessing,
    error,
    update,
    destroy,
    publish,
    unpublish,
    sync,
    mutate,
  }
}

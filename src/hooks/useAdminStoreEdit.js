'use client'

import { useState } from 'react'
import useSWR from 'swr'
import api from '@/lib/api'
import { ENDPOINTS } from '@/lib/endpoints'

export default function useAdminStoreEdit (storeId) {
  const [currentStep, setCurrentStep] = useState(0)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState(null)

  const { data: store, isLoading, mutate } = useSWR(
    storeId ? ENDPOINTS.merchants.detail(storeId) : null,
    (url) => api.get(url).then(r => r.data)
  )

  const STEPS = [
    { key: 'business', label: 'Business' },
    { key: 'gallery', label: 'Gallery' },
    { key: 'legal', label: 'Legal' },
  ]

  function nextStep () {
    if (currentStep < STEPS.length - 1) setCurrentStep(s => s + 1)
  }

  function prevStep () {
    if (currentStep > 0) setCurrentStep(s => s - 1)
  }

  async function saveStep (data) {
    setIsSubmitting(true)
    setError(null)
    try {
      await api.put(ENDPOINTS.merchants.detail(storeId), data)
      await mutate()
      return true
    } catch (err) {
      setError(err.message || 'Failed to save changes')
      return false
    } finally {
      setIsSubmitting(false)
    }
  }

  return {
    steps: STEPS,
    currentStep,
    setCurrentStep,
    nextStep,
    prevStep,
    store,
    isLoading,
    isSubmitting,
    error,
    saveStep,
    mutate,
  }
}

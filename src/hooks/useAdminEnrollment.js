'use client'

import { useState } from 'react'
import useSWR from 'swr'
import api from '@/lib/api'
import { ENDPOINTS } from '@/lib/endpoints'

const ENROLLMENT_STEPS = [
  { key: 'basic_info', label: 'Basic Info' },
  { key: 'contact', label: 'Contact' },
  { key: 'address', label: 'Address' },
  { key: 'business_details', label: 'Business' },
  { key: 'business_hours', label: 'Hours' },
  { key: 'payment_methods', label: 'Payments' },
  { key: 'gallery', label: 'Gallery' },
  { key: 'legal_docs', label: 'Documents' },
  { key: 'review', label: 'Review' },
]

export default function useAdminEnrollment (merchantId) {
  const [currentStep, setCurrentStep] = useState(0)
  const [formData, setFormData] = useState({})
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState(null)

  const { data: merchant, isLoading } = useSWR(
    merchantId ? ENDPOINTS.merchants.detail(merchantId) : null,
    (url) => api.get(url).then(r => r.data)
  )

  function nextStep () {
    if (currentStep < ENROLLMENT_STEPS.length - 1) setCurrentStep(s => s + 1)
  }

  function prevStep () {
    if (currentStep > 0) setCurrentStep(s => s - 1)
  }

  function updateStep (key, data) {
    setFormData(prev => ({ ...prev, [key]: { ...(prev[key] || {}), ...data } }))
  }

  async function submitEnrollment () {
    setIsSubmitting(true)
    setError(null)
    try {
      await api.post(ENDPOINTS.merchants.manualCreate, formData)
      return true
    } catch (err) {
      setError(err.message || 'Failed to enroll merchant')
      return false
    } finally {
      setIsSubmitting(false)
    }
  }

  return {
    steps: ENROLLMENT_STEPS,
    currentStep,
    setCurrentStep,
    nextStep,
    prevStep,
    formData,
    updateStep,
    submitEnrollment,
    merchant,
    isLoading,
    isSubmitting,
    error,
  }
}

'use client'

import { useState } from 'react'
import useSWR from 'swr'
import api from '@/lib/api'
import { ENDPOINTS } from '@/lib/endpoints'

const REVIEW_STEPS = [
  { key: 'overview', label: 'Overview' },
  { key: 'business', label: 'Business' },
  { key: 'gallery', label: 'Gallery' },
  { key: 'legal', label: 'Legal' },
  { key: 'hours', label: 'Hours' },
  { key: 'payment', label: 'Payment' },
  { key: 'decision', label: 'Decision' },
]

export default function useStoreReview (reviewId) {
  const [currentStep, setCurrentStep] = useState(0)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState(null)

  const { data: review, isLoading, mutate } = useSWR(
    reviewId ? ENDPOINTS.storeReviews.detail(reviewId) : null,
    (url) => api.get(url).then(r => r.data)
  )

  function nextStep () {
    if (currentStep < REVIEW_STEPS.length - 1) setCurrentStep(s => s + 1)
  }

  function prevStep () {
    if (currentStep > 0) setCurrentStep(s => s - 1)
  }

  async function submitComment (comment, decision) {
    setIsSubmitting(true)
    setError(null)
    try {
      await api.post(ENDPOINTS.storeReviews.comment(reviewId), { comment, decision })
      await mutate()
      return true
    } catch (err) {
      setError(err.message || 'Failed to submit review')
      return false
    } finally {
      setIsSubmitting(false)
    }
  }

  return {
    steps: REVIEW_STEPS,
    currentStep,
    setCurrentStep,
    nextStep,
    prevStep,
    review,
    isLoading,
    isSubmitting,
    error,
    submitComment,
  }
}

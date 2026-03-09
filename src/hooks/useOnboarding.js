'use client'

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import api from '@/lib/api'
import { ENDPOINTS } from '@/lib/endpoints'
import useOnboardingStore from '@/stores/onboardingStore'

const STEPS = [
  { key: 'legal', label: 'Legal Documents' },
  { key: 'billing', label: 'Billing Info' },
  { key: 'business', label: 'Business Details' },
  { key: 'contract', label: 'Contract' },
]

const STEP_ENDPOINTS = {
  legal: ENDPOINTS.onboarding.legalDocuments,
  billing: ENDPOINTS.onboarding.billingAddress,
  business: ENDPOINTS.onboarding.businessDetails,
  contract: ENDPOINTS.onboarding.signContract,
}

export default function useOnboarding () {
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState(null)

  const {
    currentStep,
    formData,
    isStepComplete,
    setStep,
    nextStep,
    prevStep,
    updateFormData,
    markStepComplete,
    reset
  } = useOnboardingStore()

  const stepKey = STEPS[currentStep]?.key

  const form = useForm({
    defaultValues: formData[stepKey] || {}
  })

  async function submitStep (data) {
    setIsSubmitting(true)
    setSubmitError(null)
    try {
      const endpoint = STEP_ENDPOINTS[stepKey]
      if (endpoint) {
        if (stepKey === 'legal' && data.files) {
          const formPayload = new FormData()
          Array.from(data.files).forEach((file, i) => {
            formPayload.append(`files[${i}]`, file)
          })
          Object.entries(data).forEach(([key, val]) => {
            if (key !== 'files') formPayload.append(key, val)
          })
          await api.post(endpoint, formPayload, {
            headers: { 'Content-Type': 'multipart/form-data' }
          })
        } else {
          await api.post(endpoint, data)
        }
      }
      updateFormData(stepKey, data)
      markStepComplete(currentStep)
      nextStep()
    } catch (err) {
      setSubmitError(err.response?.data?.message || err.message || 'Submission failed')
    } finally {
      setIsSubmitting(false)
    }
  }

  return {
    steps: STEPS,
    currentStep,
    stepKey,
    form,
    formData,
    isStepComplete,
    isSubmitting,
    submitError,
    setStep,
    nextStep,
    prevStep,
    submitStep,
    updateFormData,
    reset,
  }
}

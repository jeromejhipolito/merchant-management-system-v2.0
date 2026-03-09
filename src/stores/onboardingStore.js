'use client'

import { create } from 'zustand'

const useOnboardingStore = create((set, get) => ({
  currentStep: 0,
  formData: {
    legal: {},
    billing: {},
    business: {},
    contract: {},
  },
  isStepComplete: [false, false, false, false],

  setStep: (step) => set({ currentStep: step }),

  nextStep: () => {
    const { currentStep } = get()
    if (currentStep < 3) set({ currentStep: currentStep + 1 })
  },

  prevStep: () => {
    const { currentStep } = get()
    if (currentStep > 0) set({ currentStep: currentStep - 1 })
  },

  updateFormData: (step, data) => set((state) => ({
    formData: {
      ...state.formData,
      [step]: { ...state.formData[step], ...data }
    }
  })),

  markStepComplete: (stepIndex) => set((state) => {
    const isStepComplete = [...state.isStepComplete]
    isStepComplete[stepIndex] = true
    return { isStepComplete }
  }),

  reset: () => set({
    currentStep: 0,
    formData: { legal: {}, billing: {}, business: {}, contract: {} },
    isStepComplete: [false, false, false, false],
  })
}))

export default useOnboardingStore

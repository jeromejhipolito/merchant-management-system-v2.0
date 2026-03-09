'use client'

import { useState, useCallback } from 'react'
import api from '@/lib/api'

export default function useMutation (method = 'post') {
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState(null)

  const mutate = useCallback(async (url, data, options = {}) => {
    setIsLoading(true)
    setError(null)
    try {
      const response = await api[method](url, data, options)
      return response
    } catch (err) {
      setError(err)
      throw err
    } finally {
      setIsLoading(false)
    }
  }, [method])

  const reset = useCallback(() => setError(null), [])

  return { mutate, isLoading, error, reset }
}

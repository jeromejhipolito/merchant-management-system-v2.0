import { useState, useCallback } from 'react'

export default function useToast () {
  const [toast, setToast] = useState(null)

  const showToast = useCallback(({ title, description, variant = 'success' }) => {
    setToast({ title, description, variant })
    setTimeout(() => setToast(null), 4000)
  }, [])

  const dismissToast = useCallback(() => setToast(null), [])

  return { toast, showToast, dismissToast }
}

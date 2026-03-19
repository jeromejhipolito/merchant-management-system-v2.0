import { useState, useCallback, useRef } from 'react'

export default function useToast () {
  const [toasts, setToasts] = useState([])
  const counterRef = useRef(0)

  const showToast = useCallback(({ title, description, variant = 'success', duration = 4000 }) => {
    const id = ++counterRef.current
    setToasts((prev) => [...prev, { id, title, description, variant }])
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id))
    }, duration)
  }, [])

  const dismissToast = useCallback((id) => {
    if (id !== undefined && id !== null) {
      setToasts((prev) => prev.filter((t) => t.id !== id))
    } else {
      setToasts([])
    }
  }, [])

  return { toast: toasts, showToast, dismissToast }
}

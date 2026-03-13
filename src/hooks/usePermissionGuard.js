'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import useAuthStore from '@/stores/authStore'

export default function usePermissionGuard (requiredPermission) {
  const router = useRouter()
  const { permissions, isHydrated, hydrate } = useAuthStore()

  useEffect(() => {
    hydrate()
  }, [hydrate])

  const hasAccess = !isHydrated || !requiredPermission || permissions.includes(requiredPermission)

  useEffect(() => {
    if (isHydrated && requiredPermission && !permissions.includes(requiredPermission)) {
      router.replace('/unauthorized')
    }
  }, [isHydrated, requiredPermission, permissions, router])

  return hasAccess
}

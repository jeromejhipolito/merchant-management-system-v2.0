'use client'

import { Suspense, useEffect, useRef } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import useAuthStore from '@/stores/authStore'

function CallbackHandler () {
  const router = useRouter()
  const searchParams = useSearchParams()
  const { exchangeCode } = useAuthStore()
  const processed = useRef(false)

  useEffect(() => {
    if (processed.current) return
    processed.current = true

    const code = searchParams.get('code')
    const state = searchParams.get('state')

    if (!code || !state) {
      router.replace('/login?error=missing_params')
      return
    }

    const ALLOWED_ROLES = ['super admin', 'customer support']

    async function exchange () {
      const success = await exchangeCode(code, state)
      if (success) {
        const { getUserRole, logout } = useAuthStore.getState()
        const role = getUserRole()
        if (role && !ALLOWED_ROLES.includes(role)) {
          await logout()
          router.replace('/login?error=unauthorized_role')
          return
        }
        const redirectTo = sessionStorage.getItem('mms_redirect_after_login') || '/merchants'
        sessionStorage.removeItem('mms_redirect_after_login')
        router.replace(redirectTo)
      } else {
        router.replace('/login?error=auth_failed')
      }
    }

    exchange()
  }, [searchParams, exchangeCode, router])

  return (
    <div className='flex flex-col items-center gap-4'>
      <div className='w-10 h-10 border-3 border-action border-t-transparent rounded-full animate-spin' />
      <p className='text-sm text-neutral-500'>Completing sign in...</p>
    </div>
  )
}

export default function AuthCallbackPage () {
  return (
    <div className='min-h-screen bg-gradient-to-b from-white to-[#e1f7e8] flex flex-col items-center justify-center px-4 font-body'>
      <Suspense fallback={
        <div className='flex flex-col items-center gap-4'>
          <div className='w-10 h-10 border-3 border-action border-t-transparent rounded-full animate-spin' />
          <p className='text-sm text-neutral-500'>Loading...</p>
        </div>
      }>
        <CallbackHandler />
      </Suspense>
    </div>
  )
}

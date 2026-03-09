export const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://merchant-management-system.test/api/v1'
export const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL || 'http://merchant-management-system.test'
export const PASSPORT_CLIENT_ID = process.env.NEXT_PUBLIC_PASSPORT_CLIENT_ID || ''
export const OAUTH_REDIRECT_URI = process.env.NEXT_PUBLIC_OAUTH_REDIRECT_URI || 'http://localhost:3000/auth/callback'

if (!PASSPORT_CLIENT_ID && typeof window !== 'undefined') {
  console.warn('[MMS Auth] NEXT_PUBLIC_PASSPORT_CLIENT_ID is not set. OAuth login will fail.')
}

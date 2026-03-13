import { BACKEND_URL, PASSPORT_CLIENT_ID, OAUTH_REDIRECT_URI } from './env'
import { generatePkceChallenge } from './pkce'

const PKCE_VERIFIER_KEY = 'mms_pkce_verifier'
const PKCE_STATE_KEY = 'mms_pkce_state'

export function isAuthenticated () {
  if (typeof document === 'undefined') return false
  return document.cookie.includes('mms_authenticated=')
}

function generateState () {
  const array = new Uint8Array(32)
  crypto.getRandomValues(array)
  return Array.from(array, byte => byte.toString(16).padStart(2, '0')).join('')
}

export async function initiateLogin () {
  if (!PASSPORT_CLIENT_ID) {
    throw new Error('NEXT_PUBLIC_PASSPORT_CLIENT_ID is not configured. Cannot initiate OAuth login.')
  }
  const { codeVerifier, codeChallenge } = await generatePkceChallenge()
  const state = generateState()

  sessionStorage.setItem(PKCE_VERIFIER_KEY, codeVerifier)
  sessionStorage.setItem(PKCE_STATE_KEY, state)

  const params = new URLSearchParams({
    client_id: PASSPORT_CLIENT_ID,
    redirect_uri: OAUTH_REDIRECT_URI,
    response_type: 'code',
    scope: '',
    state,
    code_challenge: codeChallenge,
    code_challenge_method: 'S256',
    prompt: 'login'
  })

  window.location.href = `${BACKEND_URL}/oauth/authorize?${params.toString()}`
}

export async function handleCallback (code, state) {
  const savedState = sessionStorage.getItem(PKCE_STATE_KEY)
  const codeVerifier = sessionStorage.getItem(PKCE_VERIFIER_KEY)

  sessionStorage.removeItem(PKCE_STATE_KEY)
  sessionStorage.removeItem(PKCE_VERIFIER_KEY)

  if (!savedState || savedState !== state) {
    throw new Error('Invalid state parameter — possible CSRF attack')
  }

  if (!codeVerifier) {
    throw new Error('Missing PKCE code verifier')
  }

  const response = await fetch('/api/auth/exchange', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ code, code_verifier: codeVerifier })
  })

  if (!response.ok) {
    throw new Error('Token exchange failed')
  }

  return response.json()
}

export async function refreshToken () {
  const response = await fetch('/api/auth/refresh', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' }
  })

  if (!response.ok) {
    throw new Error('Token refresh failed')
  }

  return response.json()
}

export async function logout () {
  try {
    await fetch('/api/auth/logout', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' }
    })
  } catch {
    // Silently fail
  }
}

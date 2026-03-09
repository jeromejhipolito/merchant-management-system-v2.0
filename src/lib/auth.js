import Cookies from 'js-cookie'
import axios from 'axios'
import { BACKEND_URL, PASSPORT_CLIENT_ID, OAUTH_REDIRECT_URI } from './env'
import { generatePkceChallenge } from './pkce'

const TOKEN_KEY = 'mms_access_token'
const REFRESH_TOKEN_KEY = 'mms_refresh_token'
const PKCE_VERIFIER_KEY = 'mms_pkce_verifier'
const PKCE_STATE_KEY = 'mms_pkce_state'
const IS_PRODUCTION = typeof window !== 'undefined' && window.location.protocol === 'https:'

const COOKIE_OPTIONS = {
  sameSite: 'lax',
  path: '/',
  secure: IS_PRODUCTION
}

export function getToken () {
  return Cookies.get(TOKEN_KEY) || null
}

export function setToken (token) {
  Cookies.set(TOKEN_KEY, token, { ...COOKIE_OPTIONS, expires: 7 })
}

export function removeToken () {
  Cookies.remove(TOKEN_KEY)
}

export function getRefreshToken () {
  return Cookies.get(REFRESH_TOKEN_KEY) || null
}

export function setRefreshToken (token) {
  Cookies.set(REFRESH_TOKEN_KEY, token, { ...COOKIE_OPTIONS, expires: 30 })
}

export function removeRefreshToken () {
  Cookies.remove(REFRESH_TOKEN_KEY)
}

export function isAuthenticated () {
  return !!getToken()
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

  const response = await axios.post(`${BACKEND_URL}/oauth/token`, new URLSearchParams({
    grant_type: 'authorization_code',
    client_id: PASSPORT_CLIENT_ID,
    redirect_uri: OAUTH_REDIRECT_URI,
    code_verifier: codeVerifier,
    code
  }), {
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
  })

  const { access_token, refresh_token } = response.data
  setToken(access_token)
  setRefreshToken(refresh_token)
  return response.data
}

export async function logout () {
  try {
    const token = getToken()
    if (token) {
      await axios.post(`${BACKEND_URL}/oauth/token/revoke`, null, {
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: 'application/json'
        }
      })
    }
  } catch (e) {
    // Silently fail — token may already be expired
  } finally {
    removeToken()
    removeRefreshToken()
  }
}

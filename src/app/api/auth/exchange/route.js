import { cookies } from 'next/headers'
import { NextResponse } from 'next/server'

const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL || 'http://merchant-management-system.test'
const CLIENT_ID = process.env.NEXT_PUBLIC_PASSPORT_CLIENT_ID || ''
const REDIRECT_URI = process.env.NEXT_PUBLIC_OAUTH_REDIRECT_URI || 'http://localhost:3000/auth/callback'
const IS_PRODUCTION = process.env.NODE_ENV === 'production'

const COOKIE_OPTIONS = {
  httpOnly: true,
  secure: IS_PRODUCTION,
  sameSite: 'lax',
  path: '/'
}

export async function POST (request) {
  try {
    const { code, code_verifier } = await request.json()

    if (!code || !code_verifier) {
      return NextResponse.json({ error: 'Missing code or code_verifier' }, { status: 400 })
    }

    const response = await fetch(`${BACKEND_URL}/oauth/token`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        grant_type: 'authorization_code',
        client_id: CLIENT_ID,
        redirect_uri: REDIRECT_URI,
        code_verifier,
        code
      })
    })

    if (!response.ok) {
      const error = await response.text()
      return NextResponse.json({ error: 'Token exchange failed' }, { status: response.status })
    }

    const data = await response.json()
    const { access_token, refresh_token, expires_in } = data

    const cookieStore = await cookies()
    cookieStore.set('mms_access_token', access_token, {
      ...COOKIE_OPTIONS,
      maxAge: expires_in || 900
    })
    cookieStore.set('mms_refresh_token', refresh_token, {
      ...COOKIE_OPTIONS,
      maxAge: 30 * 24 * 60 * 60
    })
    cookieStore.set('mms_authenticated', '1', {
      httpOnly: false,
      secure: IS_PRODUCTION,
      sameSite: 'lax',
      path: '/',
      maxAge: 30 * 24 * 60 * 60
    })

    return NextResponse.json({ success: true })
  } catch {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

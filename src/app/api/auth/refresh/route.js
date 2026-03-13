import { cookies } from 'next/headers'
import { NextResponse } from 'next/server'

const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL || 'http://merchant-management-system.test'
const CLIENT_ID = process.env.NEXT_PUBLIC_PASSPORT_CLIENT_ID || ''
const IS_PRODUCTION = process.env.NODE_ENV === 'production'

const COOKIE_OPTIONS = {
  httpOnly: true,
  secure: IS_PRODUCTION,
  sameSite: 'lax',
  path: '/'
}

export async function POST () {
  try {
    const cookieStore = await cookies()
    const refreshToken = cookieStore.get('mms_refresh_token')?.value

    if (!refreshToken) {
      return NextResponse.json({ error: 'No refresh token' }, { status: 401 })
    }

    const response = await fetch(`${BACKEND_URL}/oauth/token`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        grant_type: 'refresh_token',
        refresh_token: refreshToken,
        client_id: CLIENT_ID
      })
    })

    if (!response.ok) {
      cookieStore.delete('mms_access_token')
      cookieStore.delete('mms_refresh_token')
      return NextResponse.json({ error: 'Refresh failed' }, { status: 401 })
    }

    const data = await response.json()
    const { access_token, refresh_token, expires_in } = data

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

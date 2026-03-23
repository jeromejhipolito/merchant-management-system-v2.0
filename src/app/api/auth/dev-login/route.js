import { cookies } from 'next/headers'
import { NextResponse } from 'next/server'

export async function POST (request) {
  if (process.env.NODE_ENV === 'production') {
    return NextResponse.json({ error: 'Not available in production' }, { status: 403 })
  }

  const { token } = await request.json()
  if (!token) {
    return NextResponse.json({ error: 'Missing token' }, { status: 400 })
  }

  const cookieStore = await cookies()
  cookieStore.set('mms_access_token', token, {
    httpOnly: true,
    secure: false,
    sameSite: 'lax',
    path: '/',
    maxAge: 28800
  })
  cookieStore.set('mms_authenticated', '1', {
    httpOnly: false,
    secure: false,
    sameSite: 'lax',
    path: '/',
    maxAge: 28800
  })

  return NextResponse.json({ success: true })
}

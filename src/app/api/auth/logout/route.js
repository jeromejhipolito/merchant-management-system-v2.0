import { cookies } from 'next/headers'
import { NextResponse } from 'next/server'

const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL || 'http://merchant-management-system.test'

export async function POST () {
  try {
    const cookieStore = await cookies()
    const token = cookieStore.get('mms_access_token')?.value

    if (token) {
      try {
        await fetch(`${BACKEND_URL}/oauth/token/revoke`, {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${token}`,
            Accept: 'application/json'
          }
        })
      } catch {
        // Silently fail — token may already be expired
      }
    }

    cookieStore.delete('mms_access_token')
    cookieStore.delete('mms_refresh_token')
    cookieStore.delete('mms_authenticated')

    return NextResponse.json({ success: true })
  } catch {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

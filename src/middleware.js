import { NextResponse } from 'next/server'

const PUBLIC_PATHS = ['/login', '/register', '/otp', '/auth/callback', '/landing']

export function middleware (request) {
  const { pathname } = request.nextUrl
  const token = request.cookies.get('mms_access_token')?.value

  const isPublicPath = PUBLIC_PATHS.some(p => pathname === p || pathname.startsWith(p + '/'))

  if (!token && !isPublicPath) {
    const loginUrl = new URL('/login', request.url)
    loginUrl.searchParams.set('from', pathname)
    return NextResponse.redirect(loginUrl)
  }

  if (token && pathname === '/login') {
    return NextResponse.redirect(new URL('/merchants', request.url))
  }

  return NextResponse.next()
}

export const config = {
  matcher: [
    '/((?!api|_next/static|_next/image|favicon.ico|.*\\.).*)'
  ]
}

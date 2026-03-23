import { cookies } from 'next/headers'
import { NextResponse } from 'next/server'

const API_URL = (process.env.NEXT_PUBLIC_API_URL || 'http://merchant-management-system.test/api/v1').replace('/api/v1', '/api/v2')

async function proxyRequest (request, { params }) {
  try {
    const { path } = await params
    const cookieStore = await cookies()
    const token = cookieStore.get('mms_access_token')?.value
    const targetPath = Array.isArray(path) ? path.join('/') : path
    const url = new URL(request.url)
    const queryString = url.search
    const targetUrl = `${API_URL}/${targetPath}${queryString}`

    const headers = {
      Accept: 'application/json',
      'X-API-Version': '1.3.0',
      'User-Agent': request.headers.get('user-agent') || 'MMS-Proxy/1.0'
    }

    if (token) {
      headers.Authorization = `Bearer ${token}`
    }

    const contentType = request.headers.get('content-type')
    if (contentType) {
      headers['Content-Type'] = contentType
    }

    const fetchOptions = {
      method: request.method,
      headers
    }

    if (!['GET', 'HEAD'].includes(request.method)) {
      if (contentType && contentType.includes('multipart/form-data')) {
        delete headers['Content-Type']
        fetchOptions.body = await request.formData()
      } else {
        fetchOptions.body = await request.text()
      }
    }

    const response = await fetch(targetUrl, fetchOptions)

    const responseHeaders = new Headers()
    response.headers.forEach((value, key) => {
      if (!['transfer-encoding', 'connection', 'set-cookie', 'content-encoding', 'content-length'].includes(key.toLowerCase())) {
        responseHeaders.set(key, value)
      }
    })

    const body = await response.text()
    return new NextResponse(body, {
      status: response.status,
      headers: responseHeaders
    })
  } catch {
    return NextResponse.json({ error: 'Proxy error' }, { status: 502 })
  }
}

export const GET = proxyRequest
export const POST = proxyRequest
export const PUT = proxyRequest
export const PATCH = proxyRequest
export const DELETE = proxyRequest

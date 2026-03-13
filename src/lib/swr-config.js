'use client'

import { SWRConfig } from 'swr'
import api from './api'
import normalizeJsonApi from './normalize-json-api'

async function fetcher (url) {
  const response = await api.get(url)

  if (response.meta !== undefined) {
    const meta = response.statistics
      ? { ...response.meta, statistics: response.statistics }
      : response.meta
    return { data: normalizeJsonApi(response.data, response.included), meta }
  }

  const body = response.data
  if (body && typeof body === 'object' && !Array.isArray(body) && 'data' in body) {
    const meta = body.statistics
      ? { ...(body.meta || {}), statistics: body.statistics }
      : body.meta || null
    return { data: normalizeJsonApi(body.data, body.included), meta }
  }

  return { data: normalizeJsonApi(body), meta: null }
}

export default function SWRProvider ({ children }) {
  return (
    <SWRConfig
      value={{
        fetcher,
        revalidateOnFocus: false,
        revalidateOnReconnect: false,
        dedupingInterval: 5000,
        errorRetryCount: 3,
        onErrorRetry: (error, key, config, revalidate, { retryCount }) => {
          if (error.status === 404 || error.status === 403) return
          if (retryCount >= 3) return
          setTimeout(() => revalidate({ retryCount }), 2000 * Math.pow(2, retryCount))
        }
      }}
    >
      {children}
    </SWRConfig>
  )
}

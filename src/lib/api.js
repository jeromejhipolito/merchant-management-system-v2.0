import axios from 'axios'
import { API_URL, BACKEND_URL, PASSPORT_CLIENT_ID } from './env'
import { getToken, setToken, setRefreshToken, getRefreshToken, removeToken, removeRefreshToken } from './auth'

let isRefreshing = false
let failedQueue = []

function processQueue (error, token = null) {
  failedQueue.forEach(prom => {
    if (error) {
      prom.reject(error)
    } else {
      prom.resolve(token)
    }
  })
  failedQueue = []
}

const api = axios.create({
  baseURL: API_URL,
  headers: {
    Accept: 'application/json',
    'Content-Type': 'application/json',
    'X-API-Version': '1.1.0'
  }
})

api.interceptors.request.use(config => {
  const token = getToken()
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  if (config.data instanceof FormData) {
    delete config.headers['Content-Type']
  }
  return config
})

api.interceptors.response.use(
  response => {
    const data = response.data
    if (data && typeof data.success !== 'undefined') {
      return {
        ...response,
        data: data.data,
        included: data.included || null,
        meta: data.meta || null,
        message: data.message || null,
        success: data.success
      }
    }
    return response
  },
  async error => {
    const originalRequest = error.config

    if (error.response?.status === 401 && !originalRequest._retry) {
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject })
        }).then(token => {
          originalRequest.headers.Authorization = `Bearer ${token}`
          return api(originalRequest)
        })
      }

      originalRequest._retry = true
      isRefreshing = true

      try {
        const refreshToken = getRefreshToken()
        if (!refreshToken) {
          throw new Error('No refresh token')
        }

        const response = await axios.post(`${BACKEND_URL}/oauth/token`, new URLSearchParams({
          grant_type: 'refresh_token',
          refresh_token: refreshToken,
          client_id: PASSPORT_CLIENT_ID
        }), {
          headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
        })

        const { access_token, refresh_token } = response.data
        setToken(access_token)
        setRefreshToken(refresh_token)

        processQueue(null, access_token)

        originalRequest.headers.Authorization = `Bearer ${access_token}`
        return api(originalRequest)
      } catch (refreshError) {
        processQueue(refreshError, null)
        removeToken()
        removeRefreshToken()
        if (typeof window !== 'undefined') {
          window.location.href = '/login'
        }
        return Promise.reject(refreshError)
      } finally {
        isRefreshing = false
      }
    }

    if (error.response?.data) {
      const apiError = {
        status: error.response.status,
        message: error.response.data.message || 'Something went wrong',
        errors: error.response.data.errors || null,
        data: error.response.data.data || null
      }
      return Promise.reject(apiError)
    }

    return Promise.reject(error)
  }
)

export default api

import axios from 'axios'
import { refreshToken } from './auth'

let isRefreshing = false
let failedQueue = []

function processQueue (error) {
  failedQueue.forEach(prom => {
    if (error) {
      prom.reject(error)
    } else {
      prom.resolve()
    }
  })
  failedQueue = []
}

const api = axios.create({
  baseURL: '/api/proxy',
  headers: {
    Accept: 'application/json',
    'Content-Type': 'application/json'
  }
})

api.interceptors.request.use(config => {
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
        }).then(() => {
          return api(originalRequest)
        })
      }

      originalRequest._retry = true
      isRefreshing = true

      try {
        await refreshToken()
        processQueue(null)
        return api(originalRequest)
      } catch (refreshError) {
        processQueue(refreshError)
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

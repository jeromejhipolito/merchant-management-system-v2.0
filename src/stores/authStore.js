'use client'

import { create } from 'zustand'
import { initiateLogin, handleCallback, logout as authLogout, isAuthenticated } from '@/lib/auth'
import api from '@/lib/api'
import { ENDPOINTS } from '@/lib/endpoints'

const useAuthStore = create((set, get) => ({
  user: null,
  permissions: [],
  isLoading: false,
  isHydrated: false,
  error: null,

  initiateOAuthLogin: async () => {
    set({ isLoading: true, error: null })
    try {
      await initiateLogin()
    } catch (err) {
      set({
        error: err.message || 'Failed to initiate login',
        isLoading: false
      })
    }
  },

  exchangeCode: async (code, state) => {
    set({ isLoading: true, error: null })
    try {
      await handleCallback(code, state)
      await get().fetchUser()
      return true
    } catch (err) {
      set({
        error: err.message || 'Authentication failed',
        isLoading: false
      })
      return false
    }
  },

  logout: async () => {
    set({ isLoading: true })
    try {
      await authLogout()
    } finally {
      set({ user: null, isLoading: false, isHydrated: true })
    }
  },

  fetchUser: async () => {
    if (!isAuthenticated()) {
      set({ user: null, permissions: [], isLoading: false, isHydrated: true })
      return
    }
    set({ isLoading: true })
    try {
      const response = await api.get(ENDPOINTS.auth.user)
      set({ user: response.data, isLoading: false, isHydrated: true, error: null })
      get().fetchPermissions()
    } catch {
      set({ user: null, permissions: [], isLoading: false, isHydrated: true })
    }
  },

  fetchPermissions: async () => {
    try {
      const response = await api.get(ENDPOINTS.auth.permissions)
      const raw = response.data || []
      const perms = Array.isArray(raw) ? raw : (raw.data || [])
      set({ permissions: perms.map(p => typeof p === 'string' ? p : p.name) })
    } catch {
      set({ permissions: [] })
    }
  },

  hasPermission: (permission) => {
    return get().permissions.includes(permission)
  },

  hydrate: () => {
    if (get().isHydrated) return
    set({ isLoading: false })
    if (isAuthenticated()) {
      get().fetchUser()
    } else {
      set({ isHydrated: true })
    }
  },

  clearError: () => set({ error: null })
}))

export default useAuthStore

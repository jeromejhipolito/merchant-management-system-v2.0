'use client'

import { create } from 'zustand'
import { initiateLogin, handleCallback, logout as authLogout, isAuthenticated } from '@/lib/auth'
import api from '@/lib/api'
import { ENDPOINTS } from '@/lib/endpoints'

const useAuthStore = create((set, get) => ({
  user: null,
  permissions: [],
  avatarUrl: null,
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
      set({ user: null, permissions: [], avatarUrl: null, isLoading: false, isHydrated: true })
      return
    }
    set({ isLoading: true })
    try {
      const response = await api.get(ENDPOINTS.auth.user)
      set({ user: response.data, isLoading: false, error: null })
      await get().fetchPermissions()
      await get().fetchAvatar()
      set({ isHydrated: true })
    } catch {
      set({ user: null, permissions: [], avatarUrl: null, isLoading: false, isHydrated: true })
    }
  },

  fetchAvatar: async () => {
    try {
      const response = await api.get(ENDPOINTS.auth.avatarRetrieve)
      const body = response.data
      const url = body?.data?.avatar ?? body?.avatar ?? response.avatar ?? null
      if (url && !url.includes('/unknown/avatar')) {
        set({ avatarUrl: url })
      } else {
        set({ avatarUrl: null })
      }
    } catch {
      set({ avatarUrl: null })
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

  getUserRole: () => {
    const user = get().user
    const data = user?.data || user
    return data?.roles?.[0]?.name || ''
  },

  isMerchant: () => {
    const role = get().getUserRole()
    return role === 'merchant' || role === 'merchant admin'
  },

  isAdmin: () => {
    const role = get().getUserRole()
    return role === 'super admin' || role === 'customer support'
  },

  hydrate: () => {
    if (get().isHydrated || get().isLoading) return
    set({ isLoading: true })
    if (isAuthenticated()) {
      get().fetchUser()
    } else {
      set({ isHydrated: true, isLoading: false })
    }
  },

  clearError: () => set({ error: null })
}))

export default useAuthStore

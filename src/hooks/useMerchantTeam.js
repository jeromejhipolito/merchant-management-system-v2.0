'use client'

import { useState } from 'react'
import useSWR from 'swr'
import api from '@/lib/api'
import { ENDPOINTS } from '@/lib/endpoints'

export default function useMerchantTeam () {
  const [isInviting, setIsInviting] = useState(false)
  const [error, setError] = useState(null)

  const { data, isLoading, mutate } = useSWR(
    ENDPOINTS.team.list,
    (url) => api.get(url).then(r => r.data).catch(() => [])
  )

  const members = Array.isArray(data) ? data : (data?.data || [])

  async function inviteMember ({ email, role }) {
    setIsInviting(true)
    setError(null)
    try {
      await api.post(ENDPOINTS.team.invite, { email, role })
      await mutate()
      return true
    } catch (err) {
      setError(err.message || 'Failed to send invitation')
      return false
    } finally {
      setIsInviting(false)
    }
  }

  async function removeMember (memberId) {
    try {
      await api.delete(ENDPOINTS.team.remove(memberId))
      await mutate()
      return true
    } catch {
      return false
    }
  }

  return {
    members,
    isLoading,
    isInviting,
    error,
    inviteMember,
    removeMember,
    mutate,
  }
}

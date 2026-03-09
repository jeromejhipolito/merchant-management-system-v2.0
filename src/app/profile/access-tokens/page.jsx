'use client'

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import PageHeader from '@/components/ui/PageHeader'
import Button from '@/components/ui/Button'
import GenericModal from '@/components/ui/GenericModal'
import FormField from '@/components/ui/FormField'
import Input from '@/components/ui/Input'
import useSWR from 'swr'
import api from '@/lib/api'
import { ENDPOINTS } from '@/lib/endpoints'

function TokenRow ({ token, onRevoke }) {
  const [showRevoke, setShowRevoke] = useState(false)
  const [isRevoking, setIsRevoking] = useState(false)

  async function handleRevoke () {
    setIsRevoking(true)
    try {
      await onRevoke(token.id)
      setShowRevoke(false)
    } catch {
      setIsRevoking(false)
    }
  }

  return (
    <>
      <div className='flex items-center gap-4 p-4 bg-white border border-neutral-200 rounded-xl hover:shadow-sm transition-shadow'>
        <div className='w-10 h-10 bg-brand-50 rounded-xl flex items-center justify-center flex-shrink-0'>
          <svg width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='#6366f1' strokeWidth='1.5'>
            <path d='M21 2l-2 2m-7.61 7.61a5.5 5.5 0 1 1-7.778 7.778 5.5 5.5 0 0 1 7.777-7.777zm0 0L15.5 7.5m0 0l3 3L22 7l-3-3m-3.5 3.5L19 4' />
          </svg>
        </div>
        <div className='flex-1 min-w-0'>
          <div className='text-[14px] font-bold text-neutral-900'>{token.name}</div>
          <div className='text-[11px] text-neutral-400'>Created {token.createdAt} · Last used: {token.lastUsed}</div>
          <div className='flex gap-1.5 mt-1.5'>
            {token.abilities.map(a => (
              <span key={a} className='text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-neutral-100 text-neutral-600 uppercase'>
                {a}
              </span>
            ))}
          </div>
        </div>
        <button
          onClick={() => setShowRevoke(true)}
          className='h-[34px] px-3 rounded-lg bg-error-light text-error text-[12px] font-semibold hover:bg-error/20 transition-colors border-none cursor-pointer flex items-center gap-1.5'
        >
          <svg width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2'>
            <polyline points='3 6 5 6 21 6' />
            <path d='M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2' />
          </svg>
          Revoke
        </button>
      </div>

      <GenericModal
        open={showRevoke}
        onClose={() => setShowRevoke(false)}
        title='Revoke Token'
        description={`Are you sure you want to revoke "${token.name}"? This cannot be undone.`}
        iconColor='error'
        icon={
          <svg width='20' height='20' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2'>
            <circle cx='12' cy='12' r='10' />
            <line x1='15' y1='9' x2='9' y2='15' />
            <line x1='9' y1='9' x2='15' y2='15' />
          </svg>
        }
        footer={
          <>
            <Button variant='outline' onClick={() => setShowRevoke(false)}>Cancel</Button>
            <Button
              onClick={handleRevoke}
              loading={isRevoking}
              className='bg-error border-error hover:bg-red-600'
            >
              {isRevoking ? 'Revoking...' : 'Revoke Token'}
            </Button>
          </>
        }
      />
    </>
  )
}

function CreateTokenModal ({ open, onClose, onCreate }) {
  const { register, handleSubmit, reset, formState: { errors } } = useForm()
  const [newToken, setNewToken] = useState(null)
  const [isCreating, setIsCreating] = useState(false)

  async function onSubmit (data) {
    setIsCreating(true)
    try {
      const res = await api.post(ENDPOINTS.accessTokens.create, data)
      setNewToken(res.data?.accessToken || res.data?.plainTextToken || res.data?.token)
      onCreate?.()
    } catch (err) {
      setNewToken(null)
    } finally {
      setIsCreating(false)
    }
  }

  function handleClose () {
    setNewToken(null)
    reset()
    onClose()
  }

  return (
    <GenericModal
      open={open}
      onClose={handleClose}
      title={newToken ? 'Token Created' : 'Create Access Token'}
      description={newToken
        ? 'Copy your token now — it will not be shown again.'
        : 'Create a new API token for programmatic access to your merchant account.'}
      footer={
        newToken
          ? <Button onClick={handleClose}>Done</Button>
          : (
            <>
              <Button variant='outline' onClick={handleClose}>Cancel</Button>
              <Button type='submit' form='token-form' disabled={isCreating}>
                {isCreating ? 'Creating...' : 'Create Token'}
              </Button>
            </>
          )
      }
    >
      {newToken ? (
        <div className='mt-2'>
          <div className='bg-neutral-900 rounded-lg p-3 flex items-center justify-between gap-3'>
            <code className='text-[12px] text-green-400 font-mono break-all'>{newToken}</code>
            <button
              onClick={() => navigator.clipboard?.writeText(newToken)}
              className='flex-shrink-0 text-[11px] font-semibold bg-neutral-700 hover:bg-neutral-600 text-white px-2.5 py-1 rounded border-none cursor-pointer'
            >
              Copy
            </button>
          </div>
          <div className='mt-2 text-[11px] text-warning flex items-center gap-1.5'>
            <svg width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2'>
              <circle cx='12' cy='12' r='10' />
              <line x1='12' y1='8' x2='12' y2='12' />
              <line x1='12' y1='16' x2='12.01' y2='16' />
            </svg>
            Store this token securely — it won&apos;t be shown again.
          </div>
        </div>
      ) : (
        <form id='token-form' onSubmit={handleSubmit(onSubmit)} className='space-y-4 mt-2'>
          <FormField label='Token Name' error={errors.name?.message} required>
            <Input
              placeholder='e.g., Production API Key'
              {...register('name', { required: 'Name is required' })}
            />
          </FormField>
          <FormField label='Permissions'>
            <div className='space-y-2'>
              {['read', 'write', 'delete'].map(ability => (
                <label key={ability} className='flex items-center gap-2 cursor-pointer'>
                  <input
                    type='checkbox'
                    value={ability}
                    className='w-4 h-4 rounded border-neutral-300 text-brand-600'
                    {...register('abilities')}
                  />
                  <span className='text-[13px] font-semibold text-neutral-700 capitalize'>{ability}</span>
                </label>
              ))}
            </div>
          </FormField>
        </form>
      )}
    </GenericModal>
  )
}

export default function AccessTokensPage () {
  const { data: tokensData, isLoading, mutate } = useSWR(
    ENDPOINTS.accessTokens.list,
    (url) => api.get(url).then(r => r.data).catch(() => [])
  )
  const tokens = Array.isArray(tokensData) ? tokensData : (tokensData?.data || [])
  const [createOpen, setCreateOpen] = useState(false)

  async function revokeToken (id) {
    await api.delete(ENDPOINTS.accessTokens.revoke(id))
    await mutate()
  }

  return (
    <div className='p-6'>
      <PageHeader
        title='Access Tokens'
        subtitle='Manage API tokens for programmatic access to your account'
        backHref='/profile'
      >
        <Button
          onClick={() => setCreateOpen(true)}
          icon={
            <svg width='14' height='14' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2.5'>
              <line x1='12' y1='5' x2='12' y2='19' />
              <line x1='5' y1='12' x2='19' y2='12' />
            </svg>
          }
        >
          Create Token
        </Button>
      </PageHeader>

      <div className='bg-info-light border border-info/20 rounded-xl px-4 py-3 mb-5 flex items-start gap-3'>
        <svg width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='#3b82f6' strokeWidth='2' className='flex-shrink-0 mt-0.5'>
          <circle cx='12' cy='12' r='10' />
          <line x1='12' y1='8' x2='12' y2='12' />
          <line x1='12' y1='16' x2='12.01' y2='16' />
        </svg>
        <div className='text-[12px] text-info leading-relaxed'>
          <strong>Keep your tokens secure.</strong> Access tokens grant programmatic access to your account. Never share them publicly or commit them to source control.
        </div>
      </div>

      {isLoading ? (
        <div className='text-center py-12 text-[13px] text-neutral-400'>Loading tokens...</div>
      ) : tokens.length === 0 ? (
        <div className='text-center py-12 text-[13px] text-neutral-400'>
          No access tokens created yet.
        </div>
      ) : (
        <div className='space-y-3'>
          {tokens.map((token) => (
            <TokenRow key={token.id} token={token} onRevoke={revokeToken} />
          ))}
        </div>
      )}

      <CreateTokenModal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        onCreate={() => mutate()}
      />
    </div>
  )
}

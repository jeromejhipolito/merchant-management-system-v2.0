'use client'

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import PageHeader from '@/components/ui/PageHeader'
import PageSkeleton from '@/components/ui/PageSkeleton'
import Button from '@/components/ui/Button'
import GenericModal from '@/components/ui/GenericModal'
import FormField from '@/components/ui/FormField'
import Input from '@/components/ui/Input'
import StatusBadge from '@/components/ui/StatusBadge'
import Avatar from '@/components/ui/Avatar'
import EmptyState from '@/components/ui/EmptyState'
import useMerchantTeam from '@/hooks/useMerchantTeam'

const ROLES = ['Manager', 'Staff', 'Viewer']

function MemberRow ({ member, onRemove }) {
  const [isRemoving, setIsRemoving] = useState(false)

  async function handleRemove () {
    setIsRemoving(true)
    try {
      await onRemove?.(member.id)
    } catch {
      setIsRemoving(false)
    }
  }

  return (
    <div className='flex items-center gap-4 p-4 bg-white border border-neutral-200 rounded-xl hover:shadow-sm transition-shadow'>
      <Avatar name={member.name} size='md' />
      <div className='flex-1 min-w-0'>
        <div className='text-[14px] font-bold text-neutral-900'>{member.name}</div>
        <div className='text-[12px] text-neutral-500'>{member.email}</div>
      </div>
      <div className='text-[12px] font-semibold text-neutral-600 bg-neutral-100 px-2.5 py-1 rounded-full'>
        {member.role}
      </div>
      <StatusBadge status={member.status} />
      <div className='text-[11px] text-neutral-400'>{member.joined}</div>
      <button
        onClick={handleRemove}
        disabled={isRemoving}
        className={`w-8 h-8 rounded-lg bg-error-light text-error flex items-center justify-center transition-colors border-none ${isRemoving ? 'opacity-60 cursor-not-allowed' : 'hover:bg-error/20 cursor-pointer'}`}
        title='Remove member'
      >
        {isRemoving
          ? <svg className='animate-spin' width='12' height='12' viewBox='0 0 24 24' fill='none'><circle cx='12' cy='12' r='10' stroke='currentColor' strokeWidth='3' opacity='0.25' /><path d='M12 2a10 10 0 0 1 10 10' stroke='currentColor' strokeWidth='3' strokeLinecap='round' /></svg>
          : <svg width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2.5'><line x1='18' y1='6' x2='6' y2='18' /><line x1='6' y1='6' x2='18' y2='18' /></svg>}
      </button>
    </div>
  )
}

function InviteModal ({ open, onClose, onInvite, isInviting, error }) {
  const { register, handleSubmit, reset, formState: { errors } } = useForm()

  function onSubmit (data) {
    onInvite(data).then(ok => { if (ok) { reset(); onClose() } })
  }

  return (
    <GenericModal
      open={open}
      onClose={onClose}
      title='Invite Team Member'
      description='Send an invitation to join your merchant team'
      footer={
        <>
          <Button variant='outline' onClick={onClose}>Cancel</Button>
          <Button type='submit' form='invite-form' disabled={isInviting}>
            {isInviting ? 'Sending...' : 'Send Invite'}
          </Button>
        </>
      }
    >
      <form id='invite-form' onSubmit={handleSubmit(onSubmit)} className='space-y-4 mt-2'>
        <FormField label='Email Address' error={errors.email?.message} required>
          <Input
            type='email'
            placeholder='colleague@example.com'
            {...register('email', {
              required: 'Email is required',
              pattern: { value: /^\S+@\S+\.\S+$/, message: 'Invalid email' }
            })}
          />
        </FormField>
        <FormField label='Role' error={errors.role?.message} required>
          <select
            className='w-full h-[38px] px-3 text-[13px] bg-white border border-neutral-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-400 appearance-none'
            {...register('role', { required: 'Role is required' })}
          >
            <option value=''>Select a role</option>
            {ROLES.map(r => <option key={r} value={r}>{r}</option>)}
          </select>
        </FormField>
        {error && (
          <div className='text-[12px] text-error bg-error-light rounded-lg px-3 py-2'>{error}</div>
        )}
      </form>
    </GenericModal>
  )
}

export default function TeamPage () {
  const { members: apiMembers, isLoading, isInviting, error, inviteMember, removeMember } = useMerchantTeam()
  const [inviteOpen, setInviteOpen] = useState(false)

  const members = apiMembers || []

  if (isLoading) return <PageSkeleton />

  return (
    <div className='p-6'>
      <PageHeader title='My Team' subtitle='Manage team members and their access roles'>
        <Button
          onClick={() => setInviteOpen(true)}
          icon={
            <svg width='14' height='14' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2.5'>
              <line x1='12' y1='5' x2='12' y2='19' />
              <line x1='5' y1='12' x2='19' y2='12' />
            </svg>
          }
        >
          Invite Member
        </Button>
      </PageHeader>

      <div className='bg-white rounded-xl border border-neutral-200 p-4 mb-4 flex items-center gap-6'>
        <div className='text-center'>
          <div className='text-[20px] font-bold text-neutral-900 font-display'>{members.length}</div>
          <div className='text-[11px] font-semibold text-neutral-400 uppercase tracking-wide'>Total</div>
        </div>
        <div className='w-px h-8 bg-neutral-200' />
        <div className='text-center'>
          <div className='text-[20px] font-bold text-success font-display'>{members.filter(m => m.status === 'active').length}</div>
          <div className='text-[11px] font-semibold text-neutral-400 uppercase tracking-wide'>Active</div>
        </div>
        <div className='w-px h-8 bg-neutral-200' />
        <div className='text-center'>
          <div className='text-[20px] font-bold text-warning font-display'>{members.filter(m => m.status === 'pending').length}</div>
          <div className='text-[11px] font-semibold text-neutral-400 uppercase tracking-wide'>Pending</div>
        </div>
      </div>

      {members.length === 0 ? (
        <EmptyState
          title='No team members yet'
          description='Invite colleagues to help manage your merchant account'
          action={<Button onClick={() => setInviteOpen(true)}>Invite First Member</Button>}
        />
      ) : (
        <div className='space-y-3'>
          {members.map((member) => (
            <MemberRow
              key={member.id}
              member={member}
              onRemove={removeMember}
            />
          ))}
        </div>
      )}

      <InviteModal
        open={inviteOpen}
        onClose={() => setInviteOpen(false)}
        onInvite={inviteMember}
        isInviting={isInviting}
        error={error}
      />
    </div>
  )
}

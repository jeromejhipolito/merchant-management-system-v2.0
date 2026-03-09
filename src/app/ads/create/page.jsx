'use client'
import { useRouter } from 'next/navigation'
import AppLayout from '@/components/layout/AppLayout'
import FormCard from '@/components/ui/FormCard'
import FormField from '@/components/ui/FormField'
import FormRow from '@/components/ui/FormRow'
import { TextInput, Select, DateInput, NumberInput, Textarea, InputWithAddon } from '@/components/ui/Input'
import Button from '@/components/ui/Button'
import { useState } from 'react'

const PLACEMENTS = [
  { id: 'banner', name: 'Top Banner', dim: '1200 × 300 px', selected: true },
  { id: 'hero', name: 'Main Hero', dim: '800 × 450 px', selected: false },
  { id: 'side', name: 'Side Banner', dim: '300 × 600 px', selected: false },
  { id: 'card', name: 'Featured Card', dim: '400 × 300 px', selected: false },
  { id: 'popup', name: 'Pop-up', dim: '500 × 500 px', selected: false },
  { id: 'mobile', name: 'Mobile Banner', dim: '375 × 200 px', selected: false },
]

const STEPS = [
  { num: 1, name: 'Ad Details', active: true },
  { num: 2, name: 'Creative Upload', active: false },
  { num: 3, name: 'Review & Submit', active: false },
]

export default function CreateAdPage () {
  const router = useRouter()
  const [selectedPlacement, setSelectedPlacement] = useState('banner')

  return (
    <AppLayout breadcrumbs={['Management', 'Ads & Promos', 'Create Ad']}>
      <div className='pb-4'>
        <a href='#' className='inline-flex items-center gap-1.5 text-brand-600 text-[13px] font-semibold no-underline mb-5 transition-opacity hover:opacity-75'>
          <svg width='14' height='14' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2.5'><polyline points='15 18 9 12 15 6' /></svg>
          Back to Ads
        </a>

        <div className='mb-6'>
          <h1 className='font-display text-[24px] font-bold text-neutral-900 mb-1'>Create New Ad</h1>
          <p className='text-[14px] text-neutral-500'>Set up an advertisement campaign for your merchants</p>
        </div>

        {/* Wizard Steps */}
        <div className='flex items-center gap-2 mb-8'>
          {STEPS.map((step, i) => (
            <div key={step.num} className='flex items-center gap-2'>
              <div className={`flex items-center gap-2.5 px-4 py-2.5 rounded-lg ${step.active ? 'bg-[#E8F5EC] border border-[#A4E4D1]' : 'bg-neutral-100'}`}>
                <div className={`w-6 h-6 rounded-full flex items-center justify-center text-[12px] font-bold ${step.active ? 'bg-[#4FA968] text-white' : 'bg-neutral-300 text-neutral-600'}`}>
                  {step.num}
                </div>
                <div>
                  <div className={`text-[10px] font-semibold ${step.active ? 'text-brand-600' : 'text-neutral-400'}`}>Step {step.num} of 3</div>
                  <div className={`text-[12px] font-semibold ${step.active ? 'text-brand-700' : 'text-neutral-500'}`}>{step.name}</div>
                </div>
              </div>
              {i < STEPS.length - 1 && (
                <div className='w-8 h-px bg-neutral-300' />
              )}
            </div>
          ))}
        </div>

        <div className='grid grid-cols-[1fr_340px] gap-6 items-start max-[1200px]:grid-cols-1'>
          {/* LEFT — Forms */}
          <div className='flex flex-col gap-5'>
            {/* Basic Information */}
            <FormCard
              icon={<svg width='14' height='14' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2.5'><circle cx='12' cy='12' r='10'/><line x1='12' y1='8' x2='12' y2='12'/><line x1='12' y1='16' x2='12.01' y2='16'/></svg>}
              title='Basic Information'
            >
              <FormRow cols={1}>
                <FormField label='Ad Title' required>
                  <TextInput placeholder='e.g., Jollibee Summer Sale Banner' defaultValue='Jollibee Summer Sale Banner' />
                </FormField>
              </FormRow>
              <FormRow cols={1}>
                <FormField label='Description'>
                  <Textarea placeholder='Brief description of this advertisement...' defaultValue='Promotional banner for Jollibee&apos;s summer sale campaign running March to May 2026.' />
                </FormField>
              </FormRow>
              <FormRow cols={2}>
                <FormField label='Merchant' required>
                  <Select options={[
                    { value: 'jollibee', label: 'Jollibee' },
                    { value: 'mcdo', label: "McDonald's" },
                    { value: 'starbucks', label: 'Starbucks' },
                  ]} defaultValue='jollibee' />
                </FormField>
                <FormField label='Store(s)' helper='Filtered by selected merchant.'>
                  <Select options={[
                    { value: 'all', label: 'All Jollibee Stores' },
                    { value: 'moa', label: 'SM Mall of Asia' },
                    { value: 'bgc', label: 'BGC High Street' },
                  ]} defaultValue='all' />
                </FormField>
              </FormRow>
              <FormRow cols={1}>
                <FormField label='Target URL' helper='Where users land after clicking this ad.'>
                  <TextInput type='url' placeholder='https://...' defaultValue='https://b-ticket.app/promos/jollibee-summer' />
                </FormField>
              </FormRow>
            </FormCard>

            {/* Ad Placement Type */}
            <FormCard
              icon={<svg width='14' height='14' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2.5'><rect x='3' y='3' width='18' height='18' rx='2'/><path d='M3 9h18M9 21V9'/></svg>}
              title='Ad Placement Type'
            >
              <p className='text-[12px] text-neutral-500 mb-4'>Select where this ad will be displayed in the app. Each placement has different dimensions and visibility.</p>
              <div className='grid grid-cols-3 gap-3 max-[900px]:grid-cols-2'>
                {PLACEMENTS.map((p) => (
                  <button
                    key={p.id}
                    type='button'
                    onClick={() => setSelectedPlacement(p.id)}
                    className={`relative flex flex-col items-center p-3 rounded-xl border-2 cursor-pointer transition-all text-left ${selectedPlacement === p.id ? 'border-[#4FA968] bg-[#E8F5EC]' : 'border-neutral-200 bg-white hover:border-neutral-300'}`}
                  >
                    <div className={`absolute top-2.5 right-2.5 w-4 h-4 rounded-full border-2 flex items-center justify-center transition-all ${selectedPlacement === p.id ? 'border-[#4FA968] bg-[#4FA968]' : 'border-neutral-300'}`}>
                      {selectedPlacement === p.id && (
                        <svg width='8' height='8' viewBox='0 0 24 24' fill='none' stroke='#fff' strokeWidth='3'><polyline points='20 6 9 17 4 12'/></svg>
                      )}
                    </div>
                    <div className={`w-full h-14 rounded-lg mb-2.5 flex items-center justify-center ${selectedPlacement === p.id ? 'bg-white/60' : 'bg-neutral-100'}`}>
                      {p.id === 'banner' && <div className='w-[90%] h-3 bg-[#4FA968] rounded opacity-60' />}
                      {p.id === 'hero' && <div className='w-[85%] h-5 bg-neutral-300 rounded' />}
                      {p.id === 'side' && <div className='w-4 h-8 bg-neutral-300 rounded' />}
                      {p.id === 'card' && <div className='w-10 h-6 bg-neutral-300 rounded' />}
                      {p.id === 'popup' && <div className='w-8 h-8 bg-neutral-300 rounded' />}
                      {p.id === 'mobile' && <div className='w-[80%] h-2.5 bg-neutral-300 rounded' />}
                    </div>
                    <div className='text-[12px] font-semibold text-neutral-900'>{p.name}</div>
                    <div className='text-[11px] text-neutral-400 mt-0.5'>{p.dim}</div>
                  </button>
                ))}
              </div>
            </FormCard>

            {/* Schedule & Budget */}
            <FormCard
              icon={<svg width='14' height='14' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2.5'><rect x='3' y='4' width='18' height='18' rx='2' ry='2'/><line x1='16' y1='2' x2='16' y2='6'/><line x1='8' y1='2' x2='8' y2='6'/><line x1='3' y1='10' x2='21' y2='10'/></svg>}
              title='Schedule & Budget'
            >
              <FormRow cols={2}>
                <FormField label='Start Date' required>
                  <DateInput defaultValue='2026-03-01' />
                </FormField>
                <FormField label='End Date' required>
                  <DateInput defaultValue='2026-05-31' />
                </FormField>
              </FormRow>
              <FormRow cols={2}>
                <FormField label='Daily Budget' helper='Maximum spend per day.'>
                  <InputWithAddon addon='₱' type='number' placeholder='0.00' defaultValue='500' />
                </FormField>
                <FormField label='Total Budget' helper='Maximum campaign spend.'>
                  <InputWithAddon addon='₱' type='number' placeholder='0.00' defaultValue='15000' />
                </FormField>
              </FormRow>
              <div className='flex items-start gap-2 mt-2 p-3 bg-[#DBEAFE] border border-[#BFDBFE] rounded-lg text-[13px] text-[#1D4ED8]'>
                <svg width='14' height='14' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2' className='flex-shrink-0 mt-0.5'><circle cx='12' cy='12' r='10'/><line x1='12' y1='8' x2='12' y2='12'/><line x1='12' y1='16' x2='12.01' y2='16'/></svg>
                At ₱500/day, your ₱15,000 total budget covers 30 days — ending Apr 30, 2026.
              </div>
            </FormCard>
          </div>

          {/* RIGHT — Preview */}
          <div className='flex flex-col gap-5'>
            <div className='bg-white border border-neutral-200 rounded-xl p-5 shadow-sm sticky top-6'>
              <div className='text-[13px] font-semibold text-neutral-700 mb-3'>Ad Preview</div>
              <div className='relative rounded-xl overflow-hidden h-[140px] mb-4 flex items-center justify-center bg-gradient-to-br from-brand-700 via-[#4FA968] to-brand-400'>
                <div className='absolute inset-0 bg-gradient-to-r from-black/30 to-transparent' />
                <div className='relative z-10 text-left pl-5'>
                  <div className='text-[10px] text-white/60 uppercase tracking-widest mb-0.5'>Jollibee</div>
                  <div className='text-[16px] font-display font-bold text-white'>Summer Sale Banner</div>
                  <div className='text-[11px] text-white/80 mt-0.5'>Visit us at b-ticket.app</div>
                  <div className='mt-2 inline-flex items-center px-3 py-1 rounded-md bg-white text-brand-700 text-[11px] font-bold'>Learn More →</div>
                </div>
                <div className='absolute top-2 right-2'>
                  <span className='text-[10px] px-2 py-0.5 rounded-full bg-white/20 text-white font-semibold'>Top Banner</span>
                </div>
              </div>
              <div className='space-y-2 text-[12px]'>
                {[
                  { label: 'Placement', value: 'Top Banner · 1200×300px' },
                  { label: 'Merchant', value: 'Jollibee' },
                  { label: 'Schedule', value: 'Mar 1 — May 31, 2026' },
                  { label: 'Budget', value: '₱500/day · ₱15,000 total' },
                ].map((item) => (
                  <div key={item.label} className='flex justify-between'>
                    <span className='text-neutral-500'>{item.label}</span>
                    <span className='font-semibold text-neutral-700'>{item.value}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className='flex items-center justify-between mt-8 pt-6 border-t border-neutral-200'>
          <Button variant='outline' onClick={() => router.push('/ads')}>Cancel</Button>
          <div className='flex items-center gap-3'>
            <Button variant='outline'>Save Draft</Button>
            <Button variant='action' icon={<svg width='13' height='13' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2' strokeLinecap='round' strokeLinejoin='round'><polyline points='9 18 15 12 9 6'/></svg>}>
              Continue to Creative Upload
            </Button>
          </div>
        </div>
      </div>
    </AppLayout>
  )
}

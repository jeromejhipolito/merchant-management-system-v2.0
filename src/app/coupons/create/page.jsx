'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import AppLayout from '@/components/layout/AppLayout'
import FormCard from '@/components/ui/FormCard'
import FormField from '@/components/ui/FormField'
import FormRow from '@/components/ui/FormRow'
import { TextInput, NumberInput, DateInput, Textarea, Select, InputWithAddon } from '@/components/ui/Input'
import { ToggleRow } from '@/components/ui/Toggle'
import Checkbox from '@/components/ui/Checkbox'
import ChipsInput from '@/components/ui/ChipsInput'
import FileUpload from '@/components/ui/FileUpload'
import Button from '@/components/ui/Button'
import CouponPreview from '@/components/ui/CouponPreview'
import SummaryCard from '@/components/ui/SummaryCard'
import useMutation from '@/hooks/useMutation'
import { ENDPOINTS } from '@/lib/endpoints'

function SectionIcon({ children }) {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      {children}
    </svg>
  )
}

const ICONS = {
  tag: <><path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z" /><line x1="7" y1="7" x2="7.01" y2="7" /></>,
  percent: <><line x1="19" y1="5" x2="5" y2="19" /><circle cx="6.5" cy="6.5" r="2.5" /><circle cx="17.5" cy="17.5" r="2.5" /></>,
  calendar: <><rect x="3" y="4" width="18" height="18" rx="2" ry="2" /><line x1="16" y1="2" x2="16" y2="6" /><line x1="8" y1="2" x2="8" y2="6" /><line x1="3" y1="10" x2="21" y2="10" /></>,
  target: <><circle cx="12" cy="12" r="10" /><circle cx="12" cy="12" r="6" /><circle cx="12" cy="12" r="2" /></>,
  eye: <><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" /><circle cx="12" cy="12" r="3" /></>,
  image: <><rect x="3" y="3" width="18" height="18" rx="2" ry="2" /><circle cx="8.5" cy="8.5" r="1.5" /><polyline points="21 15 16 10 5 21" /></>,
  list: <><line x1="8" y1="6" x2="21" y2="6" /><line x1="8" y1="12" x2="21" y2="12" /><line x1="8" y1="18" x2="21" y2="18" /><line x1="3" y1="6" x2="3.01" y2="6" /><line x1="3" y1="12" x2="3.01" y2="12" /><line x1="3" y1="18" x2="3.01" y2="18" /></>,
  save: <><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z" /><polyline points="17 21 17 13 7 13 7 21" /><polyline points="7 3 7 8 15 8" /></>,
  check: <polyline points="20 6 9 17 4 12" />,
  refresh: <><polyline points="23 4 23 10 17 10" /><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10" /></>,
  back: <polyline points="15 18 9 12 15 6" />,
}

export default function CreateCouponPage() {
  const router = useRouter()
  const { mutate: createCoupon, isLoading: isSubmitting } = useMutation('post')
  const [merchants, setMerchants] = useState(['Jollibee SM Mall', "McDonald's BGC", 'Starbucks Makati'])
  const [stores, setStores] = useState([])
  const [segments, setSegments] = useState({ all: true, new: false, premium: true, returning: false })
  const [toggles, setToggles] = useState({ hours: false, weekdays: false, weekends: false })

  function removeMerchant(i) {
    setMerchants(prev => prev.filter((_, idx) => idx !== i))
  }

  function removeStore(i) {
    setStores(prev => prev.filter((_, idx) => idx !== i))
  }

  function toggleSegment(key) {
    setSegments(prev => ({ ...prev, [key]: !prev[key] }))
  }

  function toggleRestriction(key) {
    setToggles(prev => ({ ...prev, [key]: !prev[key] }))
  }

  return (
    <AppLayout breadcrumbs={['Management', 'Coupons', 'Create Coupon']}>
      <div className="pb-4">
        <a href="#" className="inline-flex items-center gap-1.5 text-brand-600 text-[13px] font-semibold no-underline mb-5 transition-opacity duration-150 hover:opacity-75">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            {ICONS.back}
          </svg>
          Back to Coupons
        </a>

        <div className="mb-7">
          <h1 className="font-display text-[22px] font-bold text-neutral-900 mb-1">Create New Coupon</h1>
          <p className="text-[13px] text-neutral-500">Set up a promotional coupon for merchants</p>
        </div>

        <div className="grid grid-cols-[7fr_5fr] gap-6 items-start max-[1200px]:grid-cols-1">
          {/* LEFT COLUMN */}
          <div className="flex flex-col gap-5">

            {/* Basic Information */}
            <FormCard
              icon={<SectionIcon>{ICONS.tag}</SectionIcon>}
              title="Basic Information"
            >
              <FormRow>
                <FormField label="Coupon Code" required helper="Customers will enter this code at checkout.">
                  <TextInput mono placeholder="e.g., SUMMER25" defaultValue="SUMMER25" />
                  <button type="button" className="text-[11px] text-action font-semibold cursor-pointer mt-1 inline-flex items-center gap-1 hover:text-action-hover">
                    <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                      {ICONS.refresh}
                    </svg>
                    Auto-generate code
                  </button>
                </FormField>
              </FormRow>

              <FormRow>
                <FormField label="Title" required helper="Display name shown to customers.">
                  <TextInput placeholder="Summer Sale 25% Off" defaultValue="Summer Sale 25% Off" />
                </FormField>
              </FormRow>

              <FormRow>
                <FormField label="Description">
                  <Textarea placeholder="Describe the promotion..." defaultValue="Get 25% off on all participating merchants this summer season. Valid for one-time use per customer." />
                </FormField>
              </FormRow>

              <FormRow>
                <FormField label="Terms & Conditions">
                  <Textarea
                    placeholder="Enter terms and conditions..."
                    defaultValue="Cannot be combined with other offers. Valid for first-time purchases only. B-Ticket reserves the right to cancel this promotion at any time."
                    className="min-h-[70px]"
                  />
                </FormField>
              </FormRow>
            </FormCard>

            {/* Discount Configuration */}
            <FormCard
              icon={<SectionIcon>{ICONS.percent}</SectionIcon>}
              title="Discount Configuration"
            >
              <FormRow>
                <FormField label="Discount Type" required>
                  <Select defaultValue="percentage">
                    <option value="percentage">Percentage Discount</option>
                    <option value="fixed">Fixed Amount</option>
                    <option value="bogo">Buy One Get One</option>
                  </Select>
                </FormField>
              </FormRow>

              <FormRow cols={2}>
                <FormField label="Discount Value" required>
                  <InputWithAddon addon="%">
                    <NumberInput defaultValue={25} />
                  </InputWithAddon>
                </FormField>
                <FormField label="Minimum Purchase" helper="Min. purchase required (0 = no minimum).">
                  <InputWithAddon addon="₱">
                    <NumberInput placeholder="0.00" />
                  </InputWithAddon>
                </FormField>
              </FormRow>

              <FormRow cols={2}>
                <FormField label="Maximum Discount Cap">
                  <InputWithAddon addon="₱">
                    <NumberInput placeholder="No limit" />
                  </InputWithAddon>
                </FormField>
                <FormField label="Usage Limit per Customer" helper="How many times each customer can use this.">
                  <NumberInput defaultValue={1} />
                </FormField>
              </FormRow>

              <FormRow>
                <FormField label="Total Usage Limit" helper="Maximum number of times this coupon can be redeemed in total.">
                  <NumberInput placeholder="Unlimited (leave blank for no limit)" />
                </FormField>
              </FormRow>
            </FormCard>

            {/* Validity Period */}
            <FormCard
              icon={<SectionIcon>{ICONS.calendar}</SectionIcon>}
              title="Validity Period"
            >
              <FormRow cols={2}>
                <FormField label="Start Date" required>
                  <DateInput defaultValue="2026-03-01" />
                </FormField>
                <FormField label="End Date" required>
                  <DateInput defaultValue="2026-05-31" />
                </FormField>
              </FormRow>

              <div className="mt-1">
                <div className="text-[13px] font-semibold text-neutral-700 mb-2.5">Time Restrictions</div>
                <ToggleRow
                  label="Specific Hours Only"
                  subtitle="Restrict usage to certain hours of the day"
                  enabled={toggles.hours}
                  onToggle={() => toggleRestriction('hours')}
                />
                <ToggleRow
                  label="Weekdays Only"
                  subtitle="Valid Monday to Friday only"
                  enabled={toggles.weekdays}
                  onToggle={() => toggleRestriction('weekdays')}
                />
                <ToggleRow
                  label="Weekends Only"
                  subtitle="Valid Saturday and Sunday only"
                  enabled={toggles.weekends}
                  onToggle={() => toggleRestriction('weekends')}
                />
              </div>
            </FormCard>

            {/* Targeting */}
            <FormCard
              icon={<SectionIcon>{ICONS.target}</SectionIcon>}
              title="Targeting"
            >
              <FormRow>
                <FormField label="Applicable Merchants" helper="Leave blank to apply to all merchants.">
                  <ChipsInput
                    chips={merchants}
                    onRemove={removeMerchant}
                    placeholder="Search merchants..."
                  />
                </FormField>
              </FormRow>

              <FormRow>
                <FormField label="Applicable Stores" helper="Filtered by selected merchants above.">
                  <ChipsInput
                    chips={stores}
                    onRemove={removeStore}
                    placeholder="Search stores from selected merchants..."
                  />
                </FormField>
              </FormRow>

              <FormRow>
                <FormField label="Customer Segments">
                  <div className="flex flex-wrap gap-3 gap-x-5 mt-1">
                    <Checkbox label="All Customers" checked={segments.all} onChange={() => toggleSegment('all')} />
                    <Checkbox label="New Users" checked={segments.new} onChange={() => toggleSegment('new')} />
                    <Checkbox label="Premium" checked={segments.premium} onChange={() => toggleSegment('premium')} />
                    <Checkbox label="Returning" checked={segments.returning} onChange={() => toggleSegment('returning')} />
                  </div>
                </FormField>
              </FormRow>
            </FormCard>
          </div>

          {/* RIGHT COLUMN */}
          <div className="flex flex-col gap-5">

            {/* Coupon Preview */}
            <FormCard
              icon={<SectionIcon>{ICONS.eye}</SectionIcon>}
              title="Coupon Preview"
            >
              <CouponPreview
                merchant="B-Ticket Promo"
                code="SUMMER25"
                title="Summer Sale 25% Off"
                amount="25%"
                amountLabel="OFF"
                validRange="Valid: Mar 1 – May 31, 2026"
                usageLimit="1x per customer"
              />
              <div className="mt-3 text-[11px] text-neutral-400 text-center">
                Preview updates as you fill in the form
              </div>
            </FormCard>

            {/* Banner Upload */}
            <FormCard
              icon={<SectionIcon>{ICONS.image}</SectionIcon>}
              title="Coupon Banner"
            >
              <FileUpload subtitle={'PNG, JPG, WebP — Max 5MB\nRecommended: 1200 × 400px'} />
            </FormCard>

            {/* Summary */}
            <FormCard
              icon={<SectionIcon>{ICONS.list}</SectionIcon>}
              title="Coupon Summary"
            >
              <SummaryCard rows={[
                { label: 'Discount', value: '25% OFF', highlight: true },
                { label: 'Type', value: 'Percentage' },
                { label: 'Validity', value: '92 days' },
                { label: 'Start Date', value: 'Mar 1, 2026' },
                { label: 'End Date', value: 'May 31, 2026' },
                { label: 'Target Merchants', value: '3 selected' },
                { label: 'Segments', value: 'All + Premium' },
                { label: 'Usage Limit', value: 'Unlimited' },
              ]} />
            </FormCard>
          </div>
        </div>
      </div>

      {/* Form Footer */}
      <div className="bg-surface-base border-t border-neutral-200 py-4 px-8 flex items-center justify-end gap-2.5 sticky bottom-0 z-40 shadow-[0_-4px_12px_rgba(25,92,78,0.06)]">
        <Button variant="ghost" onClick={() => router.push('/coupons')}>Cancel</Button>
        <Button
          variant="outline"
          loading={isSubmitting}
          icon={
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              {ICONS.save}
            </svg>
          }
        >
          Save as Draft
        </Button>
        <Button
          variant="action"
          loading={isSubmitting}
          icon={
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              {ICONS.check}
            </svg>
          }
        >
          Create &amp; Activate
        </Button>
      </div>
    </AppLayout>
  )
}

'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import MultiStepStepper from '@/components/ui/MultiStepStepper'
import AccordionPanel from '@/components/ui/AccordionPanel'
import Button from '@/components/ui/Button'
import useOnboarding from '@/hooks/useOnboarding'

const STEPS = [
  { key: 'legal', label: 'Legal Docs' },
  { key: 'billing', label: 'Billing' },
  { key: 'business', label: 'Business' },
  { key: 'contract', label: 'Contract' },
]

const CONTRACT_SECTIONS = [
  {
    value: 'terms',
    title: 'Terms & Conditions',
    subtitle: 'General terms of service and platform usage rules',
    content: (
      <div className='text-[13px] text-neutral-600 leading-relaxed space-y-3'>
        <p>By registering as a merchant on the B-Ticket platform, you agree to abide by all platform policies, community guidelines, and applicable laws of the Republic of the Philippines.</p>
        <p>You are responsible for ensuring the accuracy of all business information submitted. False or misleading information may result in account suspension or termination.</p>
        <p>B-Ticket reserves the right to modify these terms with reasonable advance notice. Continued use of the platform constitutes acceptance of updated terms.</p>
        <p>Merchants are responsible for all transactions processed through their account and must comply with consumer protection laws and regulations.</p>
      </div>
    )
  },
  {
    value: 'privacy',
    title: 'Privacy Policy',
    subtitle: 'How we collect, use, and protect your data',
    content: (
      <div className='text-[13px] text-neutral-600 leading-relaxed space-y-3'>
        <p>We collect business information, transaction data, and usage analytics to operate and improve the B-Ticket platform. Personal data is handled in accordance with the Data Privacy Act of 2012 (RA 10173).</p>
        <p>Your data will never be sold to third parties. We may share anonymized aggregate data for research and analytics purposes.</p>
        <p>You have the right to access, correct, and request deletion of your personal data at any time by contacting our Data Privacy Officer.</p>
      </div>
    )
  },
  {
    value: 'fees',
    title: 'Fee Structure & Billing',
    subtitle: 'Platform fees, payment processing, and billing cycles',
    content: (
      <div className='text-[13px] text-neutral-600 leading-relaxed space-y-3'>
        <p>Merchant subscription fees are billed monthly or annually as selected during registration. Fees are non-refundable except in cases of service unavailability.</p>
        <p>Transaction fees (if applicable) will be deducted automatically from the merchant payout balance. Fee schedules are subject to change with 30 days advance notice.</p>
        <p>Late payments may result in service suspension. Accounts suspended for more than 60 days may be permanently terminated.</p>
      </div>
    )
  },
  {
    value: 'conduct',
    title: 'Merchant Code of Conduct',
    subtitle: 'Standards of behavior and prohibited activities',
    content: (
      <div className='text-[13px] text-neutral-600 leading-relaxed space-y-3'>
        <p>Merchants must maintain professional conduct in all interactions with customers and B-Ticket staff. Harassment, discrimination, or abusive behavior will not be tolerated.</p>
        <p>Prohibited activities include: fraudulent transactions, spam communications, misleading advertisements, and selling prohibited or counterfeit goods.</p>
        <p>Violations of this code may result in immediate account suspension pending investigation, and permanent termination for severe or repeated violations.</p>
      </div>
    )
  },
]

export default function OnboardingContractPage () {
  const router = useRouter()
  const { isSubmitting, submitError, submitStep } = useOnboarding()
  const [agreed, setAgreed] = useState(false)

  async function handleSubmit () {
    if (!agreed) return
    await submitStep({ agreed: true, agreedAt: new Date().toISOString() })
    if (!submitError) router.push('/merchant-dashboard')
  }

  return (
    <div className='min-h-screen bg-neutral-50'>
      <div className='max-w-2xl mx-auto px-6 py-10'>
        <div className='mb-8'>
          <h1 className='font-display text-[24px] font-bold text-neutral-900 mb-1'>Merchant Onboarding</h1>
          <p className='text-[14px] text-neutral-500'>Complete each step to activate your merchant account</p>
        </div>

        <MultiStepStepper steps={STEPS} currentStep={3} />

        <div className='bg-white rounded-2xl border border-neutral-200 p-6 mt-6 space-y-5'>
          <div>
            <h2 className='text-[18px] font-bold text-neutral-900 mb-1'>Merchant Agreement</h2>
            <p className='text-[13px] text-neutral-500'>
              Please read and review all sections of the merchant agreement before signing. Expand each section to read the full details.
            </p>
          </div>

          <AccordionPanel items={CONTRACT_SECTIONS} type='multiple' />

          <div
            onClick={() => setAgreed(a => !a)}
            className='flex items-start gap-3 p-4 bg-neutral-50 rounded-xl border border-neutral-200 cursor-pointer hover:bg-neutral-100 transition-colors'
          >
            <div className={`w-5 h-5 rounded border-2 flex items-center justify-center flex-shrink-0 mt-0.5 transition-colors ${
              agreed ? 'bg-brand-600 border-brand-600' : 'border-neutral-300 bg-white'
            }`}>
              {agreed && (
                <svg width='10' height='10' viewBox='0 0 24 24' fill='none' stroke='white' strokeWidth='3'>
                  <polyline points='20 6 9 17 4 12' />
                </svg>
              )}
            </div>
            <div>
              <div className='text-[13px] font-semibold text-neutral-900'>
                I have read and agree to all terms
              </div>
              <div className='text-[12px] text-neutral-500 mt-0.5'>
                By checking this box, I confirm that I have read, understood, and agree to the B-Ticket Merchant Agreement, including the Terms & Conditions, Privacy Policy, Fee Structure, and Code of Conduct.
              </div>
            </div>
          </div>

          {submitError && (
            <div className='p-3 bg-error-light text-error text-[13px] rounded-lg'>{submitError}</div>
          )}

          <div className='flex items-center justify-between pt-2 border-t border-neutral-100'>
            <Button variant='outline' type='button' onClick={() => router.push('/onboarding/business')}>
              Back
            </Button>
            <Button
              onClick={handleSubmit}
              disabled={!agreed || isSubmitting}
            >
              {isSubmitting ? 'Submitting...' : 'Complete Onboarding'}
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}

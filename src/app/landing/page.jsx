'use client'

import { useState } from 'react'
import Link from 'next/link'

function NavBar () {
  return (
    <nav className='fixed top-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-md border-b border-neutral-100'>
      <div className='max-w-6xl mx-auto px-6 py-4 flex items-center justify-between'>
        <div className='flex items-center gap-2.5'>
          <div className='w-8 h-8 bg-brand-600 rounded-lg flex items-center justify-center'>
            <svg width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='#fff' strokeWidth='2.5'>
              <path d='M2 9a3 3 0 0 1 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 0 1 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v2z' />
              <path d='M13 5v2M13 17v2M13 11v2' />
            </svg>
          </div>
          <span className='font-display text-[18px] font-bold text-neutral-900'>
            B-<span className='text-brand-600'>Ticket</span>
          </span>
        </div>
        <div className='hidden md:flex items-center gap-8'>
          {['Features', 'Pricing', 'About', 'Contact'].map(item => (
            <a key={item} href={`#${item.toLowerCase()}`} className='text-[14px] font-medium text-neutral-600 hover:text-neutral-900 no-underline transition-colors'>
              {item}
            </a>
          ))}
        </div>
        <div className='flex items-center gap-3'>
          <Link href='/login' className='text-[13px] font-semibold text-neutral-700 hover:text-neutral-900 no-underline'>
            Sign In
          </Link>
          <Link
            href='/register'
            className='h-9 px-4 bg-brand-600 hover:bg-brand-700 text-white text-[13px] font-semibold rounded-lg flex items-center no-underline transition-colors'
          >
            Get Started
          </Link>
        </div>
      </div>
    </nav>
  )
}

function HeroSection () {
  return (
    <section className='pt-28 pb-20 px-6 text-center bg-gradient-to-b from-brand-50/60 to-white'>
      <div className='max-w-3xl mx-auto'>
        <div className='inline-flex items-center gap-2 bg-brand-50 border border-brand-200 rounded-full px-4 py-1.5 text-[12px] font-semibold text-brand-600 mb-6'>
          <span className='w-1.5 h-1.5 bg-brand-600 rounded-full' />
          Trusted by 1,200+ merchants in the Philippines
        </div>
        <h1 className='font-display text-[48px] font-bold text-neutral-900 leading-tight mb-5 max-sm:text-[36px]'>
          Grow Your Business with
          <span className='text-brand-600'> Smart Merchant Tools</span>
        </h1>
        <p className='text-[17px] text-neutral-600 leading-relaxed mb-8 max-w-2xl mx-auto'>
          B-Ticket gives merchants everything they need — ads, coupons, analytics, store management, and team collaboration — all in one place.
        </p>
        <div className='flex items-center justify-center gap-4 flex-wrap'>
          <Link
            href='/register'
            className='h-12 px-8 bg-brand-600 hover:bg-brand-700 text-white text-[15px] font-bold rounded-xl flex items-center no-underline transition-colors shadow-lg shadow-brand-600/20'
          >
            Start Free Trial
          </Link>
          <a
            href='#features'
            className='h-12 px-8 bg-white border border-neutral-200 text-neutral-700 text-[15px] font-semibold rounded-xl flex items-center no-underline hover:bg-neutral-50 transition-colors'
          >
            View Features
          </a>
        </div>
        <p className='text-[12px] text-neutral-400 mt-4'>No credit card required · 30-day free trial</p>
      </div>

      <div className='mt-14 max-w-5xl mx-auto bg-white rounded-2xl border border-neutral-200 shadow-2xl shadow-neutral-200 overflow-hidden'>
        <div className='bg-neutral-100 px-4 py-3 flex items-center gap-2'>
          <div className='w-3 h-3 bg-error rounded-full' />
          <div className='w-3 h-3 bg-warning rounded-full' />
          <div className='w-3 h-3 bg-success rounded-full' />
          <div className='flex-1 ml-2 bg-white rounded-md h-6 max-w-[300px] flex items-center px-3'>
            <span className='text-[11px] text-neutral-400'>merchant.b-ticket.com/dashboard</span>
          </div>
        </div>
        <div className='p-6 bg-gradient-to-br from-neutral-50 to-brand-50/30 min-h-[280px] flex items-center justify-center'>
          <div className='grid grid-cols-4 gap-4 w-full max-sm:grid-cols-2'>
            {[
              { label: 'Revenue', value: '₱283,400', color: 'text-brand-600', trend: '+12.4%' },
              { label: 'Merchants', value: '342', color: 'text-success', trend: '+8' },
              { label: 'Active Ads', value: '29', color: 'text-warning', trend: '+3' },
              { label: 'Rating', value: '4.8', color: 'text-info', trend: '+0.2' },
            ].map((kpi, i) => (
              <div key={i} className='bg-white rounded-xl border border-neutral-200 p-4 shadow-sm'>
                <div className='text-[10px] font-semibold text-neutral-400 uppercase tracking-wide mb-1'>{kpi.label}</div>
                <div className={`text-[20px] font-bold font-display ${kpi.color}`}>{kpi.value}</div>
                <div className='text-[11px] font-semibold text-success mt-0.5'>{kpi.trend}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

const FEATURES = [
  {
    icon: (
      <svg width='22' height='22' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='1.5'>
        <path d='M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z' />
        <polyline points='9 22 9 12 15 12 15 22' />
      </svg>
    ),
    title: 'Store Management',
    description: 'Manage multiple store locations, business hours, photos, and payment methods from a single dashboard.'
  },
  {
    icon: (
      <svg width='22' height='22' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='1.5'>
        <polygon points='12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2' />
      </svg>
    ),
    title: 'Smart Advertising',
    description: 'Create targeted ad campaigns with real-time performance analytics and ROI tracking.'
  },
  {
    icon: (
      <svg width='22' height='22' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='1.5'>
        <path d='M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z' />
        <line x1='7' y1='7' x2='7.01' y2='7' />
      </svg>
    ),
    title: 'Coupon System',
    description: 'Design and manage promotional coupons with flexible discount rules, usage limits, and expiration dates.'
  },
  {
    icon: (
      <svg width='22' height='22' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='1.5'>
        <polyline points='22 12 18 12 15 21 9 3 6 12 2 12' />
      </svg>
    ),
    title: 'Analytics & Reports',
    description: 'Track revenue, customer behavior, and campaign performance with beautiful charts and insights.'
  },
  {
    icon: (
      <svg width='22' height='22' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='1.5'>
        <path d='M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2' />
        <circle cx='9' cy='7' r='4' />
        <path d='M23 21v-2a4 4 0 0 0-3-3.87' />
        <path d='M16 3.13a4 4 0 0 1 0 7.75' />
      </svg>
    ),
    title: 'Team Management',
    description: 'Invite team members with role-based access control for secure collaboration.'
  },
  {
    icon: (
      <svg width='22' height='22' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='1.5'>
        <path d='M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z' />
      </svg>
    ),
    title: 'Verified & Trusted',
    description: 'Complete our secure onboarding with document verification to build customer trust.'
  },
]

function FeaturesSection () {
  return (
    <section id='features' className='py-20 px-6'>
      <div className='max-w-5xl mx-auto'>
        <div className='text-center mb-12'>
          <h2 className='font-display text-[36px] font-bold text-neutral-900 mb-3'>Everything You Need</h2>
          <p className='text-[16px] text-neutral-500 max-w-xl mx-auto'>
            A complete platform designed for Filipino merchants to thrive in the digital marketplace.
          </p>
        </div>
        <div className='grid grid-cols-3 gap-6 max-lg:grid-cols-2 max-sm:grid-cols-1'>
          {FEATURES.map((feature, i) => (
            <div key={i} className='bg-white border border-neutral-200 rounded-2xl p-6 hover:shadow-md transition-shadow group'>
              <div className='w-12 h-12 bg-brand-50 rounded-xl flex items-center justify-center text-brand-600 mb-4 group-hover:bg-brand-100 transition-colors'>
                {feature.icon}
              </div>
              <h3 className='text-[15px] font-bold text-neutral-900 mb-2'>{feature.title}</h3>
              <p className='text-[13px] text-neutral-500 leading-relaxed'>{feature.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

const PLANS = [
  {
    name: 'Starter',
    price: '₱999',
    period: '/month',
    description: 'Perfect for new merchants just getting started',
    features: ['1 store location', 'Up to 5 ads', '10 coupons/month', 'Basic analytics', 'Email support'],
    cta: 'Start Free Trial',
    highlight: false,
  },
  {
    name: 'Business',
    price: '₱2,499',
    period: '/month',
    description: 'For growing businesses with multiple locations',
    features: ['5 store locations', 'Unlimited ads', 'Unlimited coupons', 'Advanced analytics', 'Team management (5 seats)', 'Priority support'],
    cta: 'Start Free Trial',
    highlight: true,
  },
  {
    name: 'Enterprise',
    price: 'Custom',
    period: '',
    description: 'For large corporations and multi-brand businesses',
    features: ['Unlimited stores', 'Custom ad limits', 'White-label options', 'Dedicated account manager', 'Custom integrations', '24/7 phone support'],
    cta: 'Contact Sales',
    highlight: false,
  },
]

function PricingSection () {
  return (
    <section id='pricing' className='py-20 px-6 bg-neutral-50'>
      <div className='max-w-5xl mx-auto'>
        <div className='text-center mb-12'>
          <h2 className='font-display text-[36px] font-bold text-neutral-900 mb-3'>Simple Pricing</h2>
          <p className='text-[16px] text-neutral-500'>Start free, upgrade as you grow. No hidden fees.</p>
        </div>
        <div className='grid grid-cols-3 gap-6 max-lg:grid-cols-1 max-lg:max-w-md max-lg:mx-auto'>
          {PLANS.map((plan, i) => (
            <div
              key={i}
              className={`bg-white rounded-2xl p-6 flex flex-col ${
                plan.highlight
                  ? 'border-2 border-brand-600 shadow-xl shadow-brand-600/10 relative'
                  : 'border border-neutral-200 shadow-sm'
              }`}
            >
              {plan.highlight && (
                <div className='absolute -top-3 left-1/2 -translate-x-1/2 bg-brand-600 text-white text-[11px] font-bold px-3 py-1 rounded-full'>
                  Most Popular
                </div>
              )}
              <div className='mb-5'>
                <div className='text-[13px] font-bold text-brand-600 uppercase tracking-wide mb-1'>{plan.name}</div>
                <div className='flex items-end gap-1 mb-1'>
                  <span className='font-display text-[32px] font-bold text-neutral-900'>{plan.price}</span>
                  <span className='text-[13px] text-neutral-500 mb-1.5'>{plan.period}</span>
                </div>
                <p className='text-[13px] text-neutral-500'>{plan.description}</p>
              </div>
              <ul className='flex-1 space-y-2.5 mb-6'>
                {plan.features.map((f, j) => (
                  <li key={j} className='flex items-center gap-2.5 text-[13px] text-neutral-700'>
                    <svg width='14' height='14' viewBox='0 0 24 24' fill='none' stroke='#10b981' strokeWidth='2.5'>
                      <polyline points='20 6 9 17 4 12' />
                    </svg>
                    {f}
                  </li>
                ))}
              </ul>
              <Link
                href='/register'
                className={`h-11 rounded-xl text-[14px] font-bold flex items-center justify-center no-underline transition-colors ${
                  plan.highlight
                    ? 'bg-brand-600 hover:bg-brand-700 text-white'
                    : 'bg-neutral-100 hover:bg-neutral-200 text-neutral-700'
                }`}
              >
                {plan.cta}
              </Link>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

function ContactSection () {
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)

  async function handleSubmit (e) {
    e.preventDefault()
    setIsSubmitting(true)
    await new Promise(r => setTimeout(r, 1200))
    setIsSubmitting(false)
    setSubmitted(true)
  }

  return (
    <section id='contact' className='py-20 px-6'>
      <div className='max-w-lg mx-auto text-center'>
        <h2 className='font-display text-[36px] font-bold text-neutral-900 mb-3'>Get in Touch</h2>
        <p className='text-[15px] text-neutral-500 mb-8'>Have questions? Our team is happy to help you get started.</p>

        {submitted ? (
          <div className='bg-success-light border border-success/20 rounded-2xl p-8'>
            <div className='w-12 h-12 bg-success rounded-full flex items-center justify-center mx-auto mb-4'>
              <svg width='20' height='20' viewBox='0 0 24 24' fill='none' stroke='white' strokeWidth='2.5'>
                <polyline points='20 6 9 17 4 12' />
              </svg>
            </div>
            <div className='text-[16px] font-bold text-success mb-1'>Message Sent!</div>
            <div className='text-[13px] text-success/80'>We&apos;ll get back to you within 24 hours.</div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className='space-y-4 text-left'>
            <div className='grid grid-cols-2 gap-4'>
              <div>
                <label className='block text-[12px] font-semibold text-neutral-600 mb-1.5'>First Name</label>
                <input
                  type='text'
                  placeholder='John'
                  required
                  className='w-full h-11 px-3 text-[13px] bg-white border border-neutral-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-400'
                />
              </div>
              <div>
                <label className='block text-[12px] font-semibold text-neutral-600 mb-1.5'>Last Name</label>
                <input
                  type='text'
                  placeholder='Doe'
                  required
                  className='w-full h-11 px-3 text-[13px] bg-white border border-neutral-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-400'
                />
              </div>
            </div>
            <div>
              <label className='block text-[12px] font-semibold text-neutral-600 mb-1.5'>Email</label>
              <input
                type='email'
                placeholder='john@business.com'
                required
                className='w-full h-11 px-3 text-[13px] bg-white border border-neutral-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-400'
              />
            </div>
            <div>
              <label className='block text-[12px] font-semibold text-neutral-600 mb-1.5'>Message</label>
              <textarea
                placeholder='Tell us about your business and how we can help...'
                rows={4}
                required
                className='w-full px-3 py-2.5 text-[13px] bg-white border border-neutral-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-400 resize-none'
              />
            </div>
            <button
              type='submit'
              disabled={isSubmitting}
              className='w-full h-12 bg-brand-600 hover:bg-brand-700 disabled:opacity-60 text-white text-[14px] font-bold rounded-xl transition-colors cursor-pointer border-none'
            >
              {isSubmitting ? 'Sending...' : 'Send Message'}
            </button>
          </form>
        )}
      </div>
    </section>
  )
}

function Footer () {
  return (
    <footer className='border-t border-neutral-200 py-10 px-6 bg-neutral-50'>
      <div className='max-w-5xl mx-auto flex items-center justify-between max-sm:flex-col max-sm:gap-4 max-sm:text-center'>
        <div className='flex items-center gap-2'>
          <div className='w-7 h-7 bg-brand-600 rounded-lg flex items-center justify-center'>
            <svg width='13' height='13' viewBox='0 0 24 24' fill='none' stroke='#fff' strokeWidth='2.5'>
              <path d='M2 9a3 3 0 0 1 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 0 1 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v2z' />
            </svg>
          </div>
          <span className='font-display font-bold text-neutral-900'>B-Ticket</span>
        </div>
        <div className='text-[12px] text-neutral-400'>
          2026 Betrnk Tours Inc. All rights reserved.
        </div>
        <div className='flex items-center gap-5'>
          {['Privacy', 'Terms', 'Support'].map(item => (
            <a key={item} href='#' className='text-[12px] text-neutral-400 hover:text-neutral-600 no-underline transition-colors'>
              {item}
            </a>
          ))}
        </div>
      </div>
    </footer>
  )
}

export default function LandingPage () {
  return (
    <>
      <NavBar />
      <HeroSection />
      <FeaturesSection />
      <PricingSection />
      <ContactSection />
      <Footer />
    </>
  )
}

'use client'

import { useEffect, useState } from 'react'
import { usePathname, useRouter } from 'next/navigation'
import Link from 'next/link'
import useAuthStore from '@/stores/authStore'

const NAV_SECTIONS = [
  {
    label: 'Overview',
    items: [
      { name: 'Dashboard', icon: 'grid', href: '/merchant-dashboard' },
    ],
  },
  {
    label: 'Store',
    items: [
      { name: 'My Stores', icon: 'home', href: '/stores' },
      { name: 'Store Reviews', icon: 'check-circle', href: '/reviews' },
    ],
  },
  {
    label: 'Marketing',
    items: [
      { name: 'My Ads', icon: 'star', href: '/merchant-ads' },
      { name: 'My Coupons', icon: 'tag', href: '/merchant-coupons' },
    ],
  },
  {
    label: 'Account',
    items: [
      { name: 'Team', icon: 'users', href: '/team' },
      { name: 'Profile', icon: 'user', href: '/profile' },
    ],
  },
]

const ICONS = {
  grid: <><rect x='3' y='3' width='7' height='7' /><rect x='14' y='3' width='7' height='7' /><rect x='14' y='14' width='7' height='7' /><rect x='3' y='14' width='7' height='7' /></>,
  home: <><path d='M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z' /><polyline points='9 22 9 12 15 12 15 22' /></>,
  'check-circle': <><path d='M22 11.08V12a10 10 0 1 1-5.93-9.14' /><polyline points='22 4 12 14.01 9 11.01' /></>,
  star: <polygon points='12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2' />,
  tag: <><path d='M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z' /><line x1='7' y1='7' x2='7.01' y2='7' /></>,
  users: <><path d='M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2' /><circle cx='9' cy='7' r='4' /><path d='M23 21v-2a4 4 0 0 0-3-3.87' /><path d='M16 3.13a4 4 0 0 1 0 7.75' /></>,
  user: <><path d='M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2' /><circle cx='12' cy='7' r='4' /></>,
}

function NavIcon ({ name }) {
  return (
    <svg width='15' height='15' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2' strokeLinecap='round' strokeLinejoin='round' className='flex-shrink-0'>
      {ICONS[name]}
    </svg>
  )
}

function getInitials (user) {
  if (!user) return '?'
  const first = user.first_name || user.name?.split(' ')[0] || ''
  const last = user.last_name || user.name?.split(' ')[1] || ''
  return `${first[0] || ''}${last[0] || ''}`.toUpperCase() || '?'
}

function getDisplayName (user) {
  if (!user) return 'Loading...'
  if (user.first_name) return `${user.first_name} ${user.last_name?.[0] || ''}.`
  return user.name || user.email || 'User'
}

function getRoleName (user) {
  if (!user) return ''
  if (user.roles?.length) return user.roles[0].name || user.roles[0]
  return 'Merchant'
}

export default function MerchantSidebar () {
  const pathname = usePathname()
  const router = useRouter()
  const { user, isLoading, hydrate, logout } = useAuthStore()
  const [searchQuery, setSearchQuery] = useState('')

  useEffect(() => {
    hydrate()
  }, [hydrate])

  async function handleLogout () {
    await logout()
    router.push('/login')
  }

  const query = searchQuery.toLowerCase().trim()

  const filteredSections = NAV_SECTIONS.map((section) => {
    const matchingItems = query
      ? section.items.filter((item) => item.name.toLowerCase().includes(query))
      : section.items
    return { ...section, items: matchingItems }
  }).filter((section) => section.items.length > 0)

  return (
    <aside className='fixed top-0 left-0 w-[240px] h-screen bg-gradient-to-b from-brand-800 to-brand-900 flex flex-col z-[100] overflow-y-auto'>
      <div className='flex items-center gap-2.5 px-5 pt-5 pb-4 border-b border-white/[0.08]'>
        <div className='w-8 h-8 bg-action rounded-lg flex items-center justify-center flex-shrink-0'>
          <svg width='18' height='18' viewBox='0 0 24 24' fill='none' stroke='#fff' strokeWidth='2.5'>
            <path d='M2 9a3 3 0 0 1 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 0 1 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v2z' />
            <path d='M13 5v2M13 17v2M13 11v2' />
          </svg>
        </div>
        <div>
          <span className='font-display text-base font-bold text-white tracking-tight'>
            B-<span className='text-brand-300'>Ticket</span>
          </span>
          <div className='text-[10px] text-white/40 font-semibold uppercase tracking-wide -mt-0.5'>Merchant</div>
        </div>
      </div>

      <div className='px-4 pt-3 pb-2'>
        <div className='relative'>
          <svg width='13' height='13' viewBox='0 0 24 24' fill='none' stroke='#fff' strokeWidth='2' className='absolute left-2.5 top-1/2 -translate-y-1/2 opacity-40'>
            <circle cx='11' cy='11' r='8' />
            <line x1='21' y1='21' x2='16.65' y2='16.65' />
          </svg>
          <input
            type='text'
            placeholder='Search...'
            aria-label='Search navigation'
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className='w-full bg-white/[0.07] border border-white/10 rounded-md py-[7px] pl-8 pr-2.5 text-white/70 text-xs font-body outline-none placeholder:text-white/[0.35] focus:bg-white/10'
          />
        </div>
      </div>

      <nav className='flex-1 pb-2'>
        {filteredSections.length === 0 && query && (
          <div className='px-5 py-4 text-[12px] text-white/40 text-center'>No results found</div>
        )}
        {filteredSections.map((section) => (
          <div key={section.label} className='py-2'>
            <div className='px-5 pb-1.5 text-[10px] font-semibold tracking-[0.08em] uppercase text-white/30'>
              {section.label}
            </div>
            {section.items.map((item) => {
              const isActive = pathname === item.href || (item.href !== '/' && pathname.startsWith(item.href))
              return (
                <Link
                  key={item.name}
                  href={item.href}
                  className={`flex items-center gap-2.5 py-2 px-5 text-[13px] font-medium transition-all duration-150 relative no-underline select-none ${
                    isActive
                      ? 'bg-action/[0.18] text-white'
                      : 'text-white/60 hover:bg-white/[0.06] hover:text-white'
                  }`}
                >
                  {isActive && (
                    <span className='absolute left-0 top-0 bottom-0 w-[3px] bg-action rounded-r-sm' />
                  )}
                  <NavIcon name={item.icon} />
                  {item.name}
                </Link>
              )
            })}
          </div>
        ))}
      </nav>

      <div className='mt-auto px-4 py-4 border-t border-white/[0.08] flex items-center gap-2.5'>
        {isLoading && !user ? (
          <>
            <div className='w-8 h-8 rounded-full bg-white/10 animate-pulse flex-shrink-0' />
            <div className='flex-1 min-w-0'>
              <div className='h-3.5 w-20 bg-white/10 rounded animate-pulse mb-1.5' />
              <div className='h-2.5 w-14 bg-white/10 rounded animate-pulse' />
            </div>
          </>
        ) : (
          <>
            <div className='w-8 h-8 bg-action rounded-full flex items-center justify-center text-[12px] font-bold text-white flex-shrink-0'>
              {getInitials(user)}
            </div>
            <div className='flex-1 min-w-0'>
              <div className='text-[13px] font-semibold text-white truncate'>{getDisplayName(user)}</div>
              <div className='text-[11px] text-white/40'>{getRoleName(user)}</div>
            </div>
          </>
        )}
        <button
          onClick={handleLogout}
          className='bg-transparent border-0 cursor-pointer p-1 text-white/30 hover:text-white/70 transition-colors duration-150'
          title='Logout'
        >
          <svg width='14' height='14' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2' strokeLinecap='round' strokeLinejoin='round'>
            <path d='M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4' />
            <polyline points='16 17 21 12 16 7' />
            <line x1='21' y1='12' x2='9' y2='12' />
          </svg>
        </button>
      </div>
    </aside>
  )
}

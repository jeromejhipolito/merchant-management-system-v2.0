'use client'

import Link from 'next/link'
import useSWR from 'swr'
import { ENDPOINTS } from '@/lib/endpoints'

const BREADCRUMB_ROUTES = {
  Overview: '/dashboard',
  Dashboard: '/dashboard',
  Operations: '/merchants',
  Merchants: '/merchants',
  Management: '/coupons',
  Coupons: '/coupons',
  Subscribers: '/subscribers',
  'Store Reviews': '/store-reviews',
  Configuration: '/business',
  'Business Orgs': '/business',
  'Line of Business': '/lob',
  Admin: '/users',
  Users: '/users',
  Roles: '/roles',
  Ads: '/ads',
  Campaigns: '/campaigns',
}

function IconButton ({ children, badge, href, ...rest }) {
  const cls = 'w-9 h-9 border border-neutral-200 rounded-md bg-transparent cursor-pointer flex items-center justify-center text-neutral-500 transition-all duration-150 hover:bg-neutral-100 hover:text-neutral-700 relative no-underline'
  if (href) {
    return <Link href={href} className={cls} {...rest}>{children}{badge && <Badge count={badge} />}</Link>
  }
  return <button className={cls} {...rest}>{children}{badge && <Badge count={badge} />}</button>
}

function Badge ({ count }) {
  return (
    <span className='absolute -top-1 -right-1 w-4 h-4 bg-error rounded-full text-[8px] font-bold text-white flex items-center justify-center border-2 border-white'>
      {count}
    </span>
  )
}

export default function Topbar ({ breadcrumbs = [], onMenuToggle }) {
  const { data: unread } = useSWR(ENDPOINTS.notifications?.unread || null, {
    onErrorRetry: () => {}
  })

  const unreadCount = unread?.data?.count || unread?.count || 0

  return (
    <header className='h-[60px] bg-surface-base border-b border-neutral-200 flex items-center px-4 lg:px-8 gap-4 sticky top-0 z-50 shadow-sm'>
      {onMenuToggle && (
        <button
          onClick={onMenuToggle}
          className='lg:hidden w-9 h-9 border border-neutral-200 rounded-md bg-transparent cursor-pointer flex items-center justify-center text-neutral-500 hover:bg-neutral-100 hover:text-neutral-700 transition-all duration-150'
          aria-label='Toggle menu'
        >
          <svg width='18' height='18' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2' strokeLinecap='round' strokeLinejoin='round'>
            <line x1='3' y1='6' x2='21' y2='6' />
            <line x1='3' y1='12' x2='21' y2='12' />
            <line x1='3' y1='18' x2='21' y2='18' />
          </svg>
        </button>
      )}
      <nav aria-label='Breadcrumb' className='flex items-center gap-1.5 text-[13px] text-neutral-500'>
        {breadcrumbs.map((crumb, i) => {
          const isLast = i === breadcrumbs.length - 1
          const href = !isLast ? BREADCRUMB_ROUTES[crumb] : null
          return (
            <span key={i} className='flex items-center gap-1.5'>
              {i > 0 && (
                <svg width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2' className='opacity-40'>
                  <polyline points='9 18 15 12 9 6' />
                </svg>
              )}
              {href ? (
                <Link href={href} className='hover:text-neutral-700 transition-colors duration-150 no-underline text-neutral-500'>
                  {crumb}
                </Link>
              ) : (
                <span className={isLast ? 'text-neutral-800 font-semibold' : ''}>
                  {crumb}
                </span>
              )}
            </span>
          )
        })}
      </nav>
      <div className='ml-auto flex items-center gap-3'>
        <IconButton badge={unreadCount > 0 ? unreadCount : undefined} aria-label='Notifications'>
          <svg width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2' strokeLinecap='round' strokeLinejoin='round'>
            <path d='M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9' />
            <path d='M13.73 21a2 2 0 0 1-3.46 0' />
          </svg>
        </IconButton>
        <IconButton href='/profile' aria-label='View profile'>
          <svg width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2' strokeLinecap='round' strokeLinejoin='round'>
            <circle cx='12' cy='8' r='4' />
            <path d='M20 21a8 8 0 1 0-16 0' />
          </svg>
        </IconButton>
      </div>
    </header>
  )
}

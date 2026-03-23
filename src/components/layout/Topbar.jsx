'use client'

import { useState, useRef, useEffect } from 'react'
import Link from 'next/link'
import useSWR from 'swr'
import { ENDPOINTS } from '@/lib/endpoints'
import api from '@/lib/api'

const BREADCRUMB_ROUTES = {
  Overview: '/dashboard',
  Dashboard: '/dashboard',
  Operations: '/merchants',
  Merchants: '/merchants',
  Management: '/coupons',
  Coupons: '/coupons',
  'Store Reviews': '/store-reviews',
  Configuration: '/business',
  'Business Orgs': '/business',
  'Line of Business': '/lob',
  Admin: '/users',
  Users: '/users',
  Roles: '/roles',
  Ads: '/ads',
  Campaigns: '/campaigns',
  Account: '/profile',
  'Activity Logs': '/activity-logs',
}

function IconButton ({ children, badge, href, ...rest }) {
  const cls = 'w-11 h-11 lg:w-9 lg:h-9 border border-neutral-200 rounded-md bg-transparent cursor-pointer flex items-center justify-center text-neutral-500 transition-all duration-150 hover:bg-neutral-100 hover:text-neutral-700 relative no-underline'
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

function formatTimeAgo (dateString) {
  if (!dateString) return ''
  const now = new Date()
  const date = new Date(dateString)
  const seconds = Math.floor((now - date) / 1000)
  if (seconds < 60) return 'Just now'
  const minutes = Math.floor(seconds / 60)
  if (minutes < 60) return `${minutes}m ago`
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours}h ago`
  const days = Math.floor(hours / 24)
  return `${days}d ago`
}

function NotificationsDropdown ({ unreadCount }) {
  const [isOpen, setIsOpen] = useState(false)
  const dropdownRef = useRef(null)
  const panelRef = useRef(null)
  const { data: notifications } = useSWR(
    isOpen ? ENDPOINTS.notifications.list : null,
    (url) => api.get(url).then(r => r.data?.notifications ?? r.data?.data ?? []).catch(() => []),
    { onErrorRetry: () => {} }
  )

  useEffect(() => {
    function handleClickOutside (e) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setIsOpen(false)
      }
    }
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside)
    }
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [isOpen])

  useEffect(() => {
    if (isOpen && panelRef.current) panelRef.current.focus()
  }, [isOpen])

  const items = Array.isArray(notifications) ? notifications : []

  return (
    <div ref={dropdownRef} className='relative'>
      <IconButton
        badge={unreadCount > 0 ? unreadCount : undefined}
        aria-label='Notifications'
        aria-expanded={isOpen}
        aria-haspopup='dialog'
        onClick={() => setIsOpen(prev => !prev)}
      >
        <svg width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2' strokeLinecap='round' strokeLinejoin='round'>
          <path d='M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9' />
          <path d='M13.73 21a2 2 0 0 1-3.46 0' />
        </svg>
      </IconButton>
      {isOpen && (
        <div
          ref={panelRef}
          tabIndex={-1}
          role='dialog'
          aria-label='Notifications'
          onKeyDown={(e) => { if (e.key === 'Escape') setIsOpen(false) }}
          className='absolute right-0 top-full mt-2 w-[340px] bg-white rounded-xl border border-neutral-200 shadow-lg z-50 overflow-hidden outline-none'
        >
          <div className='px-4 py-3 border-b border-neutral-100'>
            <div className='text-[14px] font-semibold text-neutral-900'>Notifications</div>
            {unreadCount > 0 && (
              <div className='text-[11px] text-neutral-500 mt-0.5'>{unreadCount} unread</div>
            )}
          </div>
          <div className='max-h-[320px] overflow-y-auto'>
            {items.length === 0 ? (
              <div className='py-10 text-center'>
                <svg width='28' height='28' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='1.5' className='mx-auto mb-2 text-neutral-300'>
                  <path d='M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9' />
                  <path d='M13.73 21a2 2 0 0 1-3.46 0' />
                </svg>
                <div className='text-[13px] text-neutral-400'>No new notifications</div>
              </div>
            ) : (
              items.map((item, i) => (
                <div
                  key={item.id || i}
                  className={`px-4 py-3 border-b border-neutral-50 hover:bg-neutral-50 transition-colors duration-150 ${!item.read_at ? 'bg-brand-50/30' : ''}`}
                >
                  <div className='flex items-start gap-2.5'>
                    <div className={`w-2 h-2 rounded-full mt-1.5 flex-shrink-0 ${!item.read_at ? 'bg-brand-500' : 'bg-transparent'}`} />
                    <div className='flex-1 min-w-0'>
                      <div className='text-[13px] text-neutral-800 leading-snug'>
                        {item.data?.message || item.message || item.title || 'Notification'}
                      </div>
                      <div className='text-[11px] text-neutral-400 mt-1'>
                        {formatTimeAgo(item.created_at)}
                      </div>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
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
          className='lg:hidden w-11 h-11 border border-neutral-200 rounded-md bg-transparent cursor-pointer flex items-center justify-center text-neutral-500 hover:bg-neutral-100 hover:text-neutral-700 transition-all duration-150'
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
                <svg width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2' className='opacity-40' aria-hidden='true'>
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
        <NotificationsDropdown unreadCount={unreadCount} />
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

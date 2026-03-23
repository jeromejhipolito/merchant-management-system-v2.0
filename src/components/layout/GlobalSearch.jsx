'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import api from '@/lib/api'
import { ENDPOINTS } from '@/lib/endpoints'

const SEARCH_CATEGORIES = [
  { key: 'merchants', label: 'Merchants', endpoint: ENDPOINTS.merchants.list, icon: 'home', href: (item) => `/merchants/${item.slug || item.id}`, getName: (item) => item.attributes?.store_name || item.store_name || item.name || item.email },
  { key: 'coupons', label: 'Coupons', endpoint: ENDPOINTS.promotions.list, icon: 'tag', href: (item) => `/coupons/${item.id}`, getName: (item) => item.attributes?.title || item.title || item.code },
  { key: 'users', label: 'Users', endpoint: ENDPOINTS.users.list, icon: 'users', href: (item) => `/users/${item.id}`, getName: (item) => item.attributes?.name || item.name || item.email },
  { key: 'ads', label: 'Ads', endpoint: ENDPOINTS.ads.list, icon: 'star', href: (item) => `/ads/${item.id}`, getName: (item) => item.attributes?.title || item.title || item.name },
  { key: 'campaigns', label: 'Campaigns', endpoint: ENDPOINTS.campaigns.list, icon: 'send', href: (item) => `/campaigns/${item.id}`, getName: (item) => item.attributes?.campaign_name || item.campaign_name || item.name },
  { key: 'storeReviews', label: 'Store Reviews', endpoint: ENDPOINTS.storeReviews.list, icon: 'check-circle', href: (item) => `/store-reviews/${item.id}`, getName: (item) => item.attributes?.store_name || item.store_name || item.reviewer_name }
]

const ICONS = {
  home: <><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" /><polyline points="9 22 9 12 15 12 15 22" /></>,
  tag: <><path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z" /><line x1="7" y1="7" x2="7.01" y2="7" /></>,
  users: <><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M23 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" /></>,
  star: <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />,
  send: <path d="M3 11l19-9-9 19-2-8-8-2z" />,
  'check-circle': <><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" /><polyline points="22 4 12 14.01 9 11.01" /></>
}

function CategoryIcon ({ name }) {
  return (
    <svg width='13' height='13' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2' strokeLinecap='round' strokeLinejoin='round' className='flex-shrink-0 opacity-60'>
      {ICONS[name]}
    </svg>
  )
}

export default function GlobalSearch ({ navSections, onNavigate }) {
  const [query, setQuery] = useState('')
  const [debouncedQuery, setDebouncedQuery] = useState('')
  const [results, setResults] = useState({})
  const [isSearching, setIsSearching] = useState(false)
  const [showResults, setShowResults] = useState(false)
  const [selectedIndex, setSelectedIndex] = useState(-1)
  const inputRef = useRef(null)
  const panelRef = useRef(null)
  const router = useRouter()
  const abortRef = useRef(null)

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedQuery(query.trim()), 300)
    return () => clearTimeout(timer)
  }, [query])

  useEffect(() => {
    if (!debouncedQuery || debouncedQuery.length < 2) {
      setResults({})
      setIsSearching(false)
      return
    }

    if (abortRef.current) abortRef.current.abort()
    const controller = new AbortController()
    abortRef.current = controller

    setIsSearching(true)

    const timeout = setTimeout(() => {
      controller.abort()
      setIsSearching(false)
    }, 8000)

    const searches = SEARCH_CATEGORIES.map(async (cat) => {
      try {
        const response = await api.get(cat.endpoint, {
          params: { 'filter[q]': debouncedQuery, 'page[size]': 3 },
          signal: controller.signal
        })
        const items = response.data || []
        return { key: cat.key, items: items.slice(0, 3) }
      } catch {
        return { key: cat.key, items: [] }
      }
    })

    Promise.allSettled(searches).then((settled) => {
      if (controller.signal.aborted) return
      const newResults = {}
      settled.forEach((s) => {
        if (s.status === 'fulfilled' && s.value.items.length > 0) {
          newResults[s.value.key] = s.value.items
        }
      })
      setResults(newResults)
      setIsSearching(false)
    }).catch(() => {
      setIsSearching(false)
    })

    return () => { controller.abort(); clearTimeout(timeout) }
  }, [debouncedQuery])

  const filteredNavItems = query.trim()
    ? navSections.flatMap((s) => s.items).filter((item) => item.name.toLowerCase().includes(query.toLowerCase().trim()))
    : []

  const allResults = []
  if (filteredNavItems.length > 0) {
    allResults.push({ type: 'nav', label: 'Pages', items: filteredNavItems.map((item) => ({ name: item.name, href: item.href, icon: item.icon })) })
  }
  SEARCH_CATEGORIES.forEach((cat) => {
    if (results[cat.key]?.length > 0) {
      allResults.push({
        type: 'data',
        label: cat.label,
        icon: cat.icon,
        items: results[cat.key].map((item) => ({
          name: cat.getName(item),
          href: cat.href(item),
          icon: cat.icon
        }))
      })
    }
  })

  const flatItems = allResults.flatMap((g) => g.items)
  const hasResults = allResults.length > 0
  const showPanel = showResults && query.trim().length > 0

  function handleSelect (href) {
    setQuery('')
    setShowResults(false)
    setResults({})
    setSelectedIndex(-1)
    onNavigate?.()
    router.push(href)
  }

  const handleKeyDown = useCallback((e) => {
    if (e.key === 'Escape') {
      if (query) {
        setQuery('')
        setShowResults(false)
        setResults({})
      }
      return
    }
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setSelectedIndex((prev) => (prev < flatItems.length - 1 ? prev + 1 : 0))
      return
    }
    if (e.key === 'ArrowUp') {
      e.preventDefault()
      setSelectedIndex((prev) => (prev > 0 ? prev - 1 : flatItems.length - 1))
      return
    }
    if (e.key === 'Enter' && selectedIndex >= 0 && flatItems[selectedIndex]) {
      e.preventDefault()
      handleSelect(flatItems[selectedIndex].href)
    }
  }, [query, selectedIndex, flatItems]) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    function handleClickOutside (e) {
      if (panelRef.current && !panelRef.current.contains(e.target) && inputRef.current && !inputRef.current.contains(e.target)) {
        setShowResults(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  useEffect(() => {
    setSelectedIndex(-1)
  }, [query])

  let itemIndex = -1

  return (
    <div className='px-4 pt-3 pb-2 relative'>
      <div className='relative'>
        <svg width='13' height='13' viewBox='0 0 24 24' fill='none' stroke='#fff' strokeWidth='2' className='absolute left-2.5 top-1/2 -translate-y-1/2 opacity-40' aria-hidden='true'>
          <circle cx='11' cy='11' r='8' />
          <line x1='21' y1='21' x2='16.65' y2='16.65' />
        </svg>
        <input
          ref={inputRef}
          type='search'
          placeholder='Search...'
          aria-label='Global search'
          role='combobox'
          aria-expanded={showPanel}
          aria-controls='global-search-results'
          aria-autocomplete='list'
          value={query}
          onChange={(e) => { setQuery(e.target.value); setShowResults(true) }}
          onFocus={() => { if (query.trim()) setShowResults(true) }}
          onKeyDown={handleKeyDown}
          className='w-full bg-white/[0.07] border border-white/10 rounded-md py-[7px] pl-8 pr-2.5 text-white/70 text-xs font-body outline-none placeholder:text-white/[0.35] focus:bg-white/10'
        />
      </div>

      {showPanel && (
        <div
          ref={panelRef}
          id='global-search-results'
          role='listbox'
          aria-label='Search results'
          className='absolute left-2 right-2 top-full mt-1 bg-white rounded-lg border border-neutral-200 shadow-xl z-[110] max-h-[400px] overflow-y-auto'
        >
          {isSearching && !hasResults && (
            <div className='px-3 py-4 text-center'>
              <div className='w-4 h-4 border-2 border-brand-500 border-t-transparent rounded-full animate-spin mx-auto mb-2' />
              <div className='text-[11px] text-neutral-400'>Searching...</div>
            </div>
          )}

          {!isSearching && !hasResults && query.trim().length >= 2 && (
            <div className='px-3 py-4 text-center'>
              <div className='text-[12px] text-neutral-400'>No results for &ldquo;{query.trim()}&rdquo;</div>
            </div>
          )}

          {!isSearching && query.trim().length < 2 && query.trim().length > 0 && (
            <div className='px-3 py-3 text-center'>
              <div className='text-[11px] text-neutral-400'>Type at least 2 characters to search</div>
            </div>
          )}

          {allResults.map((group) => (
            <div key={group.label}>
              <div className='px-3 pt-2 pb-1 text-[10px] font-semibold uppercase tracking-wider text-neutral-400'>
                {group.label}
              </div>
              {group.items.map((item) => {
                itemIndex++
                const idx = itemIndex
                const isSelected = idx === selectedIndex
                return (
                  <button
                    key={`${group.label}-${item.href}`}
                    role='option'
                    aria-selected={isSelected}
                    onClick={() => handleSelect(item.href)}
                    className={`w-full text-left px-3 py-2 flex items-center gap-2 text-[12px] transition-colors duration-100 border-0 bg-transparent cursor-pointer ${
                      isSelected ? 'bg-brand-50 text-brand-700' : 'text-neutral-700 hover:bg-neutral-50'
                    }`}
                  >
                    <CategoryIcon name={item.icon} />
                    <span className='truncate'>{item.name || 'Untitled'}</span>
                  </button>
                )
              })}
            </div>
          ))}

          {hasResults && (
            <div className='px-3 py-2 border-t border-neutral-100 text-[10px] text-neutral-400 text-center'>
              <kbd className='px-1 py-0.5 bg-neutral-100 rounded text-[9px] font-mono'>↑↓</kbd> navigate
              <span className='mx-1.5'>·</span>
              <kbd className='px-1 py-0.5 bg-neutral-100 rounded text-[9px] font-mono'>↵</kbd> select
              <span className='mx-1.5'>·</span>
              <kbd className='px-1 py-0.5 bg-neutral-100 rounded text-[9px] font-mono'>esc</kbd> close
            </div>
          )}
        </div>
      )}
    </div>
  )
}

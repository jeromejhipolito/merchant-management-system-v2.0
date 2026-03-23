'use client'

import { useState, useRef, useEffect, useCallback } from 'react'
import useSWRInfinite from 'swr/infinite'

function normalizeItems (data) {
  if (!data) return []
  return data.flatMap(page => {
    const items = page?.data || []
    return items.map(item => {
      if (item && typeof item === 'object' && 'type' in item && 'attributes' in item) {
        return { id: item.id, ...item.attributes }
      }
      return item
    })
  })
}

export default function AsyncFilterSelect ({ endpoint, value, onChange, placeholder = 'All', displayKey = 'name', valueKey = 'id', formatLabel, 'aria-label': ariaLabel }) {
  const [open, setOpen] = useState(false)
  const [search, setSearch] = useState('')
  const [debouncedSearch, setDebouncedSearch] = useState('')
  const containerRef = useRef(null)
  const inputRef = useRef(null)
  const listRef = useRef(null)

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(search), 300)
    return () => clearTimeout(timer)
  }, [search])

  const getKey = useCallback((pageIndex) => {
    const params = new URLSearchParams()
    params.set('page[number]', String(pageIndex + 1))
    params.set('page[size]', '20')
    if (debouncedSearch) params.set('filter[q]', debouncedSearch)
    return `${endpoint}?${params.toString()}`
  }, [endpoint, debouncedSearch])

  const { data, size, setSize, isLoading, isValidating } = useSWRInfinite(
    open ? getKey : () => null,
    { revalidateOnFocus: false, revalidateFirstPage: false }
  )

  const items = normalizeItems(data)
  const lastPage = data?.[data.length - 1]
  const meta = lastPage?.meta || null
  const hasMore = meta ? meta.current_page < meta.last_page : false

  const [selectedLabel, setSelectedLabel] = useState('')

  useEffect(() => {
    if (!value) { setSelectedLabel(''); return }
    const found = items.find(i => String(i[valueKey]) === String(value))
    if (found) {
      setSelectedLabel(formatLabel ? formatLabel(found) : found[displayKey])
    }
  }, [value, items, valueKey, displayKey, formatLabel])

  useEffect(() => {
    if (value && !selectedLabel && open && items.length > 0) {
      const found = items.find(i => String(i[valueKey]) === String(value))
      if (found) setSelectedLabel(formatLabel ? formatLabel(found) : found[displayKey])
    }
  }, [items])

  useEffect(() => {
    function handleClickOutside (e) {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false)
        setSearch('')
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  function handleScroll () {
    if (!listRef.current || !hasMore || isValidating) return
    const { scrollTop, scrollHeight, clientHeight } = listRef.current
    if (scrollHeight - scrollTop - clientHeight < 50) {
      setSize(size + 1)
    }
  }

  function handleSelect (item) {
    const val = item ? String(item[valueKey]) : ''
    const label = item ? (formatLabel ? formatLabel(item) : item[displayKey]) : ''
    onChange(val)
    setSelectedLabel(label)
    setOpen(false)
    setSearch('')
  }

  return (
    <div ref={containerRef} className='relative'>
      <button
        type='button'
        onClick={() => { setOpen(!open); setTimeout(() => inputRef.current?.focus(), 50) }}
        aria-label={ariaLabel}
        className={`h-9 bg-neutral-50 border rounded-lg px-2.5 text-[13px] outline-none cursor-pointer flex items-center gap-1.5 transition-all max-w-[220px] ${open ? 'border-action shadow-[0_0_0_3px_rgba(79,169,104,0.1)]' : 'border-neutral-200'} ${value ? 'text-neutral-800 font-medium' : 'text-neutral-700'}`}
      >
        <span className='truncate'>{value && selectedLabel ? selectedLabel : placeholder}</span>
        <svg width='10' height='10' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2.5' className='flex-shrink-0 opacity-50'>
          <polyline points={open ? '18 15 12 9 6 15' : '6 9 12 15 18 9'} />
        </svg>
      </button>

      {open && (
        <div className='absolute z-50 top-full left-0 mt-1 w-[260px] bg-white border border-neutral-200 rounded-lg shadow-lg overflow-hidden'>
          <div className='p-2 border-b border-neutral-100'>
            <input
              ref={inputRef}
              type='text'
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder='Type to search...'
              className='w-full h-[32px] px-2.5 text-[13px] border border-neutral-200 rounded-md outline-none focus:border-action bg-surface-base placeholder:text-neutral-400'
            />
          </div>
          <div ref={listRef} onScroll={handleScroll} className='max-h-[240px] overflow-y-auto'>
            <button
              type='button'
              onClick={() => handleSelect(null)}
              className={`w-full px-3 py-2 text-left text-[13px] hover:bg-neutral-50 transition-colors cursor-pointer border-none bg-transparent ${!value ? 'text-brand-700 font-medium bg-brand-50' : 'text-neutral-500 italic'}`}
            >
              {placeholder}
            </button>
            {isLoading && items.length === 0 ? (
              <div className='px-3 py-4 text-center text-[12px] text-neutral-400'>Loading...</div>
            ) : items.length === 0 && debouncedSearch ? (
              <div className='px-3 py-4 text-center text-[12px] text-neutral-400'>No results</div>
            ) : (
              <>
                {items.map((item) => (
                  <button
                    key={item[valueKey]}
                    type='button'
                    onClick={() => handleSelect(item)}
                    className={`w-full px-3 py-2 text-left text-[13px] hover:bg-neutral-50 transition-colors cursor-pointer border-none bg-transparent ${String(item[valueKey]) === String(value) ? 'bg-brand-50 text-brand-700 font-medium' : 'text-neutral-700'}`}
                  >
                    {formatLabel ? formatLabel(item) : item[displayKey]}
                  </button>
                ))}
                {isValidating && <div className='px-3 py-2 text-center text-[11px] text-neutral-400'>Loading more...</div>}
                {!hasMore && items.length > 0 && <div className='px-3 py-1.5 text-center text-[11px] text-neutral-300'>All loaded</div>}
              </>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

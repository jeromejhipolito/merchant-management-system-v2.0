'use client'

import { useState, useEffect, useRef } from 'react'

export default function FilterBar({ children, searchPlaceholder = 'Search...', onSearch, value, actions, debounceMs = 300 }) {
  const [localValue, setLocalValue] = useState(value ?? '')
  const timerRef = useRef(null)

  useEffect(() => {
    setLocalValue(value ?? '')
  }, [value])

  function handleChange (e) {
    const v = e.target.value
    setLocalValue(v)
    if (timerRef.current) clearTimeout(timerRef.current)
    timerRef.current = setTimeout(() => {
      onSearch?.(v)
    }, debounceMs)
  }

  useEffect(() => {
    return () => { if (timerRef.current) clearTimeout(timerRef.current) }
  }, [])

  return (
    <div className="bg-surface-base rounded-lg border border-neutral-200 p-3 flex items-center gap-3 mb-5 flex-wrap">
      <div className="relative">
        <svg
          width="14"
          height="14"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400"
        >
          <circle cx="11" cy="11" r="8" />
          <line x1="21" y1="21" x2="16.65" y2="16.65" />
        </svg>
        <input
          type="text"
          placeholder={searchPlaceholder}
          value={localValue}
          onChange={handleChange}
          className="w-[260px] bg-neutral-50 border border-neutral-200 rounded-md py-2 pl-9 pr-3 text-[13px] text-neutral-700 outline-none font-body placeholder:text-neutral-400 focus:border-action focus:ring-1 focus:ring-action/20 transition-colors"
        />
      </div>
      {children && (
        <>
          <div className="w-px h-7 bg-neutral-200" />
          {children}
        </>
      )}
      {actions && (
        <div className="ml-auto flex items-center gap-2">
          {actions}
        </div>
      )}
    </div>
  )
}

function StatusTabs({ tabs, active, onChange }) {
  return (
    <div className="flex items-center gap-1">
      {tabs.map((tab) => (
        <button
          key={tab.value}
          onClick={() => onChange?.(tab.value)}
          className={`px-3 py-1.5 rounded-md text-[12px] font-semibold cursor-pointer transition-colors ${
            active === tab.value
              ? 'bg-brand-600 text-white'
              : 'bg-neutral-100 text-neutral-600 hover:bg-neutral-200'
          }`}
        >
          {tab.label}
          {tab.count !== undefined && (
            <span className={`ml-1.5 text-[10px] px-1 py-px rounded-[8px] ${
              active === tab.value ? 'bg-white/20' : 'bg-neutral-200'
            }`}>
              {tab.count}
            </span>
          )}
        </button>
      ))}
    </div>
  )
}

function FilterSelect({ options, defaultValue, value, onChange, label, searchable = true }) {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const containerRef = useRef(null)
  const inputRef = useRef(null)

  const selected = options.find((o) => o.value === value) || options[0]
  const filtered = query
    ? options.filter((o) => o.label.toLowerCase().includes(query.toLowerCase()))
    : options

  useEffect(() => {
    function handleClickOutside (e) {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false)
        setQuery('')
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  useEffect(() => {
    if (open && searchable && inputRef.current) {
      inputRef.current.focus()
    }
  }, [open, searchable])

  function handleSelect (val) {
    onChange?.(val)
    setOpen(false)
    setQuery('')
  }

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        aria-label={label || selected?.label || 'Filter'}
        onClick={() => setOpen(!open)}
        className="h-[34px] bg-neutral-50 border border-neutral-200 rounded-md px-3 pr-7 text-[12px] font-medium text-neutral-600 outline-none cursor-pointer font-body transition-colors hover:bg-neutral-100 focus:border-action focus:ring-1 focus:ring-action/20 relative whitespace-nowrap"
      >
        {selected?.label}
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#A3A9A7" strokeWidth="2.5" className="absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none">
          <polyline points="6 9 12 15 18 9" />
        </svg>
      </button>
      {open && (
        <div className="absolute top-full left-0 mt-1 bg-white border border-neutral-200 rounded-lg shadow-lg z-50 min-w-[200px] max-h-[280px] overflow-hidden flex flex-col">
          {searchable && (
            <div className="p-2 border-b border-neutral-100">
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search..."
                className="w-full bg-neutral-50 border border-neutral-200 rounded-md py-1.5 px-2.5 text-[12px] text-neutral-700 outline-none font-body placeholder:text-neutral-400 focus:border-action"
              />
            </div>
          )}
          <div className="overflow-y-auto py-1">
            {filtered.length === 0 && (
              <div className="px-3 py-2 text-[12px] text-neutral-400">No results</div>
            )}
            {filtered.map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => handleSelect(opt.value)}
                className={`w-full text-left px-3 py-1.5 text-[12px] font-medium cursor-pointer transition-colors ${
                  opt.value === value
                    ? 'bg-brand-50 text-brand-700'
                    : 'text-neutral-600 hover:bg-neutral-50'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

export { StatusTabs, FilterSelect }

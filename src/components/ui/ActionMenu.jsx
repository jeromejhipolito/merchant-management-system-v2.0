'use client'

import { useState, useRef, useEffect, useCallback } from 'react'
import { createPortal } from 'react-dom'

export default function ActionMenu({ items = [] }) {
  const [open, setOpen] = useState(false)
  const [pos, setPos] = useState({ top: 0, left: 0 })
  const btnRef = useRef(null)
  const menuRef = useRef(null)

  const updatePosition = useCallback(() => {
    if (!btnRef.current) return
    const rect = btnRef.current.getBoundingClientRect()
    setPos({
      top: rect.bottom + 4,
      left: rect.right - 160
    })
  }, [])

  useEffect(() => {
    if (!open) return
    updatePosition()
    function handleClickOutside (e) {
      if (
        btnRef.current && !btnRef.current.contains(e.target) &&
        menuRef.current && !menuRef.current.contains(e.target)
      ) {
        setOpen(false)
      }
    }
    function handleScroll () { setOpen(false) }
    document.addEventListener('mousedown', handleClickOutside)
    window.addEventListener('scroll', handleScroll, true)
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
      window.removeEventListener('scroll', handleScroll, true)
    }
  }, [open, updatePosition])

  return (
    <>
      <button
        ref={btnRef}
        aria-label="Actions"
        aria-expanded={open}
        aria-haspopup="true"
        onClick={(e) => { e.stopPropagation(); setOpen(!open) }}
        className="w-8 h-8 rounded-md flex items-center justify-center text-neutral-400 hover:bg-neutral-100 hover:text-neutral-600 transition-colors cursor-pointer"
      >
        <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor">
          <circle cx="12" cy="5" r="2" /><circle cx="12" cy="12" r="2" /><circle cx="12" cy="19" r="2" />
        </svg>
      </button>
      {open && typeof document !== 'undefined' && createPortal(
        <div
          ref={menuRef}
          className="fixed w-40 bg-white rounded-lg border border-neutral-200 shadow-lg py-1 z-[9999]"
          style={{ top: pos.top, left: pos.left }}
        >
          {items.map((item, i) => (
            <button
              key={i}
              onClick={(e) => { e.stopPropagation(); setOpen(false); item.onClick?.() }}
              className={`w-full text-left px-3 py-2 text-[13px] flex items-center gap-2 transition-colors cursor-pointer ${
                item.danger
                  ? 'text-error hover:bg-error-light'
                  : 'text-neutral-700 hover:bg-neutral-50'
              }`}
            >
              {item.icon && (
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  {item.icon}
                </svg>
              )}
              {item.label}
            </button>
          ))}
        </div>,
        document.body
      )}
    </>
  )
}

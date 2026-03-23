'use client'

import { useState } from 'react'

const PAGE_SIZE = 10

export default function PaginatedCheckList ({ items = [], selectedIds = [], onToggle, displayKey = 'name', valueKey = 'id', groupKey, variant = 'checkbox', loading, emptyMessage = 'No items available.' }) {
  const [showAll, setShowAll] = useState(false)

  if (loading) {
    return <div className='text-[12px] text-neutral-400 py-2'>Loading...</div>
  }

  if (items.length === 0) {
    return <div className='text-[12px] text-neutral-400 py-2'>{emptyMessage}</div>
  }

  const stringIds = selectedIds.map(String)
  const selectedItems = items.filter((item) => stringIds.includes(String(item[valueKey])))
  const unselectedItems = items.filter((item) => !stringIds.includes(String(item[valueKey])))
  const sortedItems = [...selectedItems, ...unselectedItems]

  const visibleItems = showAll ? sortedItems : sortedItems.slice(0, PAGE_SIZE)
  const hasMore = sortedItems.length > PAGE_SIZE

  if (variant === 'pill') {
    return (
      <div>
        <div className='flex flex-wrap gap-2 mt-1'>
          {visibleItems.map((item) => {
            const isSelected = stringIds.includes(String(item[valueKey]))
            const label = groupKey && item[groupKey] ? `${item[displayKey]} (${item[groupKey]})` : item[displayKey]
            return (
              <button
                key={item[valueKey]}
                type='button'
                onClick={() => onToggle(item[valueKey])}
                className={`px-3 py-1.5 rounded-lg text-[12px] font-medium border transition-all cursor-pointer ${isSelected ? 'bg-brand-50 text-brand-700 border-brand-300' : 'bg-white text-neutral-600 border-neutral-200 hover:border-brand-300'}`}
              >
                {label}
              </button>
            )
          })}
        </div>
        {hasMore && (
          <button
            type='button'
            onClick={() => setShowAll(!showAll)}
            className='mt-2 text-[12px] font-semibold text-brand-600 hover:text-brand-700 bg-transparent border-0 cursor-pointer p-0 transition-colors'
          >
            {showAll ? 'Show less' : `See more (${sortedItems.length - PAGE_SIZE} more)`}
          </button>
        )}
      </div>
    )
  }

  return (
    <div>
      <div className='flex flex-wrap gap-3'>
        {visibleItems.map((item) => {
          const isSelected = stringIds.includes(String(item[valueKey]))
          return (
            <label key={item[valueKey]} className='inline-flex items-center gap-2 cursor-pointer text-[13px] text-neutral-700'>
              <input
                type='checkbox'
                checked={isSelected}
                onChange={() => onToggle(String(item[valueKey]))}
                className='w-4 h-4 rounded border-neutral-300 text-brand-600 focus:ring-brand-500'
              />
              {item[displayKey]}
            </label>
          )
        })}
      </div>
      {hasMore && (
        <button
          type='button'
          onClick={() => setShowAll(!showAll)}
          className='mt-2 text-[12px] font-semibold text-brand-600 hover:text-brand-700 bg-transparent border-0 cursor-pointer p-0 transition-colors'
        >
          {showAll ? 'Show less' : `See more (${sortedItems.length - PAGE_SIZE} more)`}
        </button>
      )}
    </div>
  )
}

'use client'

import { useCallback } from 'react'

const DAYS = [
  { key: 'monday', label: 'Monday', short: 'Mon' },
  { key: 'tuesday', label: 'Tuesday', short: 'Tue' },
  { key: 'wednesday', label: 'Wednesday', short: 'Wed' },
  { key: 'thursday', label: 'Thursday', short: 'Thu' },
  { key: 'friday', label: 'Friday', short: 'Fri' },
  { key: 'saturday', label: 'Saturday', short: 'Sat' },
  { key: 'sunday', label: 'Sunday', short: 'Sun' },
]

const DEFAULT_SLOT = { open: '09:00', close: '17:00' }

function TimeInput ({ value, onChange, disabled }) {
  return (
    <input
      type='time'
      value={value || ''}
      onChange={(e) => onChange(e.target.value)}
      disabled={disabled}
      className='h-[34px] px-2.5 text-[12px] bg-white border border-neutral-200 rounded-lg text-neutral-900 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-400 disabled:bg-neutral-50 disabled:text-neutral-400'
    />
  )
}

function DayRow ({ day, slots = [], enabled, onToggleDay, onAddSlot, onRemoveSlot, onUpdateSlot, disabled }) {
  return (
    <div className='flex items-start gap-3 py-2.5 border-b border-neutral-100 last:border-b-0'>
      <button
        type='button'
        onClick={() => !disabled && onToggleDay(day.key)}
        disabled={disabled}
        className={`w-[72px] h-[34px] rounded-lg text-[12px] font-semibold cursor-pointer border transition-colors flex-shrink-0 ${
          enabled
            ? 'bg-brand-50 text-brand-700 border-brand-200'
            : 'bg-neutral-50 text-neutral-400 border-neutral-200'
        } ${disabled ? 'cursor-not-allowed' : ''}`}
      >
        {day.short}
      </button>

      {enabled ? (
        <div className='flex-1'>
          {slots.map((slot, idx) => (
            <div key={idx} className='flex items-center gap-2 mb-1.5 last:mb-0'>
              <TimeInput value={slot.open} onChange={(v) => onUpdateSlot(day.key, idx, 'open', v)} disabled={disabled} />
              <span className='text-[11px] text-neutral-400'>to</span>
              <TimeInput value={slot.close} onChange={(v) => onUpdateSlot(day.key, idx, 'close', v)} disabled={disabled} />
              {slots.length > 1 && !disabled && (
                <button
                  type='button'
                  onClick={() => onRemoveSlot(day.key, idx)}
                  className='w-6 h-6 rounded flex items-center justify-center text-neutral-400 hover:text-error hover:bg-error-light cursor-pointer bg-transparent border-none transition-colors'
                >
                  <svg width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2' strokeLinecap='round' strokeLinejoin='round'>
                    <line x1='18' y1='6' x2='6' y2='18' /><line x1='6' y1='6' x2='18' y2='18' />
                  </svg>
                </button>
              )}
            </div>
          ))}
          {!disabled && (
            <button
              type='button'
              onClick={() => onAddSlot(day.key)}
              className='text-[11px] font-semibold text-brand-600 hover:text-brand-700 cursor-pointer bg-transparent border-none mt-1'
            >
              + Add time slot
            </button>
          )}
        </div>
      ) : (
        <div className='flex items-center h-[34px] text-[12px] text-neutral-400'>
          Closed
        </div>
      )}
    </div>
  )
}

function DisplayRow ({ day, slots }) {
  if (!slots || slots.length === 0) {
    return (
      <div className='flex items-center gap-3 py-1.5'>
        <span className='w-[72px] text-[12px] font-semibold text-neutral-400'>{day.short}</span>
        <span className='text-[12px] text-neutral-400'>Closed</span>
      </div>
    )
  }

  return (
    <div className='flex items-start gap-3 py-1.5'>
      <span className='w-[72px] text-[12px] font-semibold text-neutral-700'>{day.short}</span>
      <div>
        {slots.map((slot, idx) => (
          <div key={idx} className='text-[12px] text-neutral-600'>
            {slot.open} – {slot.close}
          </div>
        ))}
      </div>
    </div>
  )
}

export default function BusinessHoursBuilder ({ value = {}, onChange, disabled, mode = 'edit' }) {
  const handleToggleDay = useCallback((dayKey) => {
    const current = value[dayKey]
    const newValue = { ...value }
    if (current && current.length > 0) {
      delete newValue[dayKey]
    } else {
      newValue[dayKey] = [{ ...DEFAULT_SLOT }]
    }
    onChange?.(newValue)
  }, [value, onChange])

  const handleAddSlot = useCallback((dayKey) => {
    const newValue = { ...value }
    newValue[dayKey] = [...(newValue[dayKey] || []), { ...DEFAULT_SLOT }]
    onChange?.(newValue)
  }, [value, onChange])

  const handleRemoveSlot = useCallback((dayKey, slotIndex) => {
    const newValue = { ...value }
    newValue[dayKey] = newValue[dayKey].filter((_, i) => i !== slotIndex)
    if (newValue[dayKey].length === 0) delete newValue[dayKey]
    onChange?.(newValue)
  }, [value, onChange])

  const handleUpdateSlot = useCallback((dayKey, slotIndex, field, val) => {
    const newValue = { ...value }
    newValue[dayKey] = newValue[dayKey].map((slot, i) =>
      i === slotIndex ? { ...slot, [field]: val } : slot
    )
    onChange?.(newValue)
  }, [value, onChange])

  if (mode === 'display') {
    return (
      <div className='bg-white border border-neutral-200 rounded-xl p-4'>
        <div className='text-[11px] font-semibold uppercase tracking-[0.5px] text-neutral-500 mb-2'>Business Hours</div>
        {DAYS.map((day) => (
          <DisplayRow key={day.key} day={day} slots={value[day.key]} />
        ))}
      </div>
    )
  }

  return (
    <div className='bg-white border border-neutral-200 rounded-xl p-4'>
      <div className='text-[11px] font-semibold uppercase tracking-[0.5px] text-neutral-500 mb-3'>Business Hours</div>
      {DAYS.map((day) => (
        <DayRow
          key={day.key}
          day={day}
          slots={value[day.key] || []}
          enabled={Boolean(value[day.key]?.length)}
          onToggleDay={handleToggleDay}
          onAddSlot={handleAddSlot}
          onRemoveSlot={handleRemoveSlot}
          onUpdateSlot={handleUpdateSlot}
          disabled={disabled}
        />
      ))}
    </div>
  )
}

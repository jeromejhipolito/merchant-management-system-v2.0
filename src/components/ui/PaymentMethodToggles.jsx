'use client'

const defaultMethods = [
  { key: 'cash', label: 'Cash', icon: '💵' },
  { key: 'gcash', label: 'GCash', icon: '📱' },
  { key: 'maya', label: 'Maya', icon: '📱' },
  { key: 'credit_card', label: 'Credit Card', icon: '💳' },
  { key: 'debit_card', label: 'Debit Card', icon: '💳' },
  { key: 'bank_transfer', label: 'Bank Transfer', icon: '🏦' },
]

function PaymentChip ({ method, selected, onToggle, disabled }) {
  const isActive = selected?.includes(method.key)

  return (
    <button
      type='button'
      onClick={() => !disabled && onToggle?.(method.key)}
      disabled={disabled}
      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[12px] font-semibold border transition-all cursor-pointer ${
        isActive
          ? 'bg-brand-50 text-brand-700 border-brand-200 hover:bg-brand-100'
          : 'bg-white text-neutral-500 border-neutral-200 hover:bg-neutral-50 hover:border-neutral-300'
      } ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
    >
      <span className='text-[14px]'>{method.icon}</span>
      {method.label}
      {isActive && (
        <svg width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2.5' strokeLinecap='round' strokeLinejoin='round'>
          <polyline points='20 6 9 17 4 12' />
        </svg>
      )}
    </button>
  )
}

export default function PaymentMethodToggles ({ value = [], onChange, methods, disabled, mode = 'edit' }) {
  const paymentMethods = methods || defaultMethods

  function handleToggle (key) {
    if (!onChange) return
    const newValue = value.includes(key)
      ? value.filter((k) => k !== key)
      : [...value, key]
    onChange(newValue)
  }

  if (mode === 'display') {
    const selected = paymentMethods.filter((m) => value.includes(m.key))
    return (
      <div className='flex flex-wrap gap-2'>
        {selected.length > 0 ? selected.map((m) => (
          <span key={m.key} className='inline-flex items-center gap-1.5 px-2.5 py-1 bg-brand-50 text-brand-700 rounded-full text-[12px] font-semibold border border-brand-200'>
            <span className='text-[14px]'>{m.icon}</span>
            {m.label}
          </span>
        )) : (
          <span className='text-[12px] text-neutral-400'>No payment methods selected</span>
        )}
      </div>
    )
  }

  return (
    <div>
      <div className='flex flex-wrap gap-2'>
        {paymentMethods.map((method) => (
          <PaymentChip
            key={method.key}
            method={method}
            selected={value}
            onToggle={handleToggle}
            disabled={disabled}
          />
        ))}
      </div>
      {value.length > 0 && (
        <div className='text-[11px] text-neutral-400 mt-2'>
          {value.length} payment method{value.length > 1 ? 's' : ''} selected
        </div>
      )}
    </div>
  )
}

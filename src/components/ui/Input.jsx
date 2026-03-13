import { forwardRef } from 'react'

const baseClasses = 'w-full h-[38px] border-[1.5px] border-neutral-200 rounded-md px-3 text-[13px] font-body text-neutral-800 bg-surface-base outline-none transition-all duration-150 focus:border-action focus:shadow-[0_0_0_3px_rgba(79,169,104,0.15)] placeholder:text-neutral-400'

export const TextInput = forwardRef(function TextInput ({ className = '', mono, ...props }, ref) {
  return (
    <input
      ref={ref}
      type="text"
      className={`${baseClasses} ${mono ? 'font-mono tracking-[0.05em] uppercase' : ''} ${className}`}
      {...props}
    />
  )
})

export const NumberInput = forwardRef(function NumberInput ({ className = '', ...props }, ref) {
  return (
    <input
      ref={ref}
      type="number"
      className={`${baseClasses} ${className}`}
      {...props}
    />
  )
})

export const DateInput = forwardRef(function DateInput ({ className = '', ...props }, ref) {
  return (
    <input
      ref={ref}
      type="date"
      className={`${baseClasses} ${className}`}
      {...props}
    />
  )
})

export const TimeInput = forwardRef(function TimeInput ({ className = '', ...props }, ref) {
  return (
    <input
      ref={ref}
      type="time"
      className={`${baseClasses} ${className}`}
      {...props}
    />
  )
})

export const Textarea = forwardRef(function Textarea ({ className = '', ...props }, ref) {
  return (
    <textarea
      ref={ref}
      className={`${baseClasses} h-auto min-h-[90px] py-2.5 px-3 resize-y leading-relaxed ${className}`}
      {...props}
    />
  )
})

export const Select = forwardRef(function Select ({ children, options, className = '', ...props }, ref) {
  return (
    <select
      ref={ref}
      className={`${baseClasses} appearance-none bg-[url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%23717876' stroke-width='2'%3E%3Cpolyline points='6 9 12 15 18 9'%3E%3C/polyline%3E%3C/svg%3E")] bg-no-repeat bg-[position:right_12px_center] pr-9 cursor-pointer ${className}`}
      {...props}
    >
      {options
        ? options.map((opt) => <option key={opt.value} value={opt.value}>{opt.label}</option>)
        : children}
    </select>
  )
})

export default TextInput

export function InputWithAddon ({ addon, addonPosition = 'left', children, id, type, placeholder, ...inputProps }) {
  const inner = children || <input id={id} type={type || 'text'} placeholder={placeholder} className={baseClasses + ' rounded-l-none rounded-r-md'} {...inputProps} />
  if (addonPosition === 'left') {
    return (
      <div className="flex items-stretch">
        <span className="h-[38px] px-3 bg-neutral-100 border-[1.5px] border-neutral-200 border-r-0 rounded-l-md flex items-center text-[13px] font-semibold text-neutral-600 whitespace-nowrap">
          {addon}
        </span>
        <div className="flex-1 [&>input]:rounded-l-none [&>input]:rounded-r-md">
          {inner}
        </div>
      </div>
    )
  }
  return (
    <div className="flex items-stretch">
      <div className="flex-1 [&>input]:rounded-r-none [&>input]:rounded-l-md">
        {inner}
      </div>
      <span className="h-[38px] px-3 bg-neutral-100 border-[1.5px] border-neutral-200 border-l-0 rounded-r-md flex items-center text-[13px] font-semibold text-neutral-600 whitespace-nowrap">
        {addon}
      </span>
    </div>
  )
}

InputWithAddon.displayName = 'InputWithAddonInput'

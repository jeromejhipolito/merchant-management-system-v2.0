const variants = {
  ghost: 'bg-transparent text-neutral-600 border-transparent hover:bg-neutral-100',
  outline: 'bg-transparent text-neutral-700 border-neutral-300 hover:bg-neutral-50 hover:border-neutral-400',
  action: 'bg-action text-white border-action hover:bg-action-hover hover:border-action-hover',
  danger: 'bg-red-500 text-white border-red-500 hover:bg-red-600 hover:border-red-600',
}

function Spinner ({ className = '' }) {
  return (
    <svg className={`animate-spin ${className}`} width='14' height='14' viewBox='0 0 24 24' fill='none'>
      <circle cx='12' cy='12' r='10' stroke='currentColor' strokeWidth='3' strokeLinecap='round' opacity='0.25' />
      <path d='M12 2a10 10 0 0 1 10 10' stroke='currentColor' strokeWidth='3' strokeLinecap='round' />
    </svg>
  )
}

export default function Button ({ variant = 'action', icon, children, loading, disabled, className = '', ...props }) {
  const isDisabled = disabled || loading
  return (
    <button
      className={`h-[38px] px-5 rounded-md text-[13px] font-semibold font-body inline-flex items-center gap-[7px] transition-all duration-150 border-[1.5px] ${variants[variant] || variants.action} ${isDisabled ? 'opacity-60 cursor-not-allowed pointer-events-none' : 'cursor-pointer'} ${className}`}
      disabled={isDisabled}
      {...props}
    >
      {loading ? <Spinner /> : icon}
      {children}
    </button>
  )
}

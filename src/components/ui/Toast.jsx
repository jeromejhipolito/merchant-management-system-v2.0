const variantStyles = {
  success: 'bg-success/10 border-success/30 text-success',
  error: 'bg-error/10 border-error/30 text-error',
  warning: 'bg-warning/10 border-warning/30 text-warning'
}

function ToastItem ({ toast, onDismiss }) {
  return (
    <div className={`flex items-start gap-3 px-4 py-3 rounded-xl border shadow-lg max-w-sm ${variantStyles[toast.variant] || variantStyles.success}`}>
      <div className='flex-1 min-w-0'>
        <div className='text-[13px] font-semibold'>{toast.title}</div>
        {toast.description && (
          <div className='text-[12px] opacity-80 mt-0.5'>{toast.description}</div>
        )}
      </div>
      <button
        className='text-current opacity-60 hover:opacity-100 cursor-pointer'
        onClick={onDismiss}
        aria-label='Dismiss notification'
      >
        <svg width='14' height='14' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2'><path d='M18 6L6 18M6 6l12 12' /></svg>
      </button>
    </div>
  )
}

export default function Toast ({ toast, onDismiss }) {
  if (!toast) return null

  if (Array.isArray(toast)) {
    if (toast.length === 0) return null
    return (
      <div className='fixed bottom-6 right-6 z-[100] flex flex-col gap-2'>
        {toast.map((t) => (
          <ToastItem key={t.id} toast={t} onDismiss={() => onDismiss(t.id)} />
        ))}
      </div>
    )
  }

  return (
    <div className='fixed bottom-6 right-6 z-[100] animate-in slide-in-from-bottom-2'>
      <ToastItem toast={toast} onDismiss={onDismiss} />
    </div>
  )
}

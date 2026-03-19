const STEPS = [
  { key: 'created', label: 'Created' },
  { key: 'ready_for_publish', label: 'Ready' },
  { key: 'scheduled', label: 'Scheduled' },
  { key: 'active', label: 'Active' },
  { key: 'completed', label: 'Completed' }
]

const STATUS_INDEX = {
  ready_for_publish: 1,
  scheduled: 2,
  active: 3,
  completed: 4,
  paused: 3,
  cancelled: 2
}

function isTerminal (status) {
  return ['paused', 'cancelled'].includes(status)
}

export default function StatusTimeline ({ status, createdAt, startDate, endDate }) {
  const currentIndex = STATUS_INDEX[status] ?? 0
  const terminal = isTerminal(status)

  const dates = {
    created: createdAt,
    ready_for_publish: null,
    scheduled: startDate ? `Starts ${startDate}` : null,
    active: startDate || null,
    completed: endDate ? `Ends ${endDate}` : null
  }

  return (
    <div className='bg-white rounded-xl border border-neutral-200 p-5'>
      <div className='text-[13px] font-semibold text-neutral-500 uppercase tracking-wide mb-4'>Status Timeline</div>

      <div className='flex items-start justify-between relative'>
        <div className='absolute top-[10px] left-[10px] right-[10px] h-[2px] bg-neutral-200' />
        <div
          className='absolute top-[10px] left-[10px] h-[2px] bg-action transition-all duration-500'
          style={{ width: `${(currentIndex / (STEPS.length - 1)) * 100}%`, maxWidth: 'calc(100% - 20px)' }}
        />

        {STEPS.map((step, i) => {
          const isPast = i < currentIndex
          const isCurrent = i === currentIndex
          const isFuture = i > currentIndex

          return (
            <div key={step.key} className='flex flex-col items-center relative z-10' style={{ flex: '1 1 0', minWidth: 0 }}>
              <div
                className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all ${
                  isPast
                    ? 'bg-action border-action'
                    : isCurrent
                      ? terminal
                        ? 'bg-warning border-warning'
                        : 'bg-action border-action ring-4 ring-action/20'
                      : 'bg-white border-neutral-300'
                }`}
              >
                {isPast && (
                  <svg width='10' height='10' viewBox='0 0 24 24' fill='none' stroke='white' strokeWidth='3' strokeLinecap='round' strokeLinejoin='round'>
                    <polyline points='20 6 9 17 4 12' />
                  </svg>
                )}
                {isCurrent && !isFuture && (
                  <div className={`w-2 h-2 rounded-full ${terminal ? 'bg-white' : 'bg-white'}`} />
                )}
              </div>

              <div className={`text-[11px] mt-1.5 text-center ${isCurrent ? 'font-bold text-neutral-900' : isPast ? 'font-medium text-neutral-600' : 'text-neutral-400'}`}>
                {isCurrent && terminal ? (status === 'paused' ? 'Paused' : 'Cancelled') : step.label}
              </div>

              {dates[step.key] && (isPast || isCurrent) && (
                <div className='text-[10px] text-neutral-400 mt-0.5 text-center'>{dates[step.key]}</div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}

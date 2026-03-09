const typeColors = {
  info: 'bg-info-light text-info border-info/20',
  success: 'bg-success-light text-success border-success/20',
  warning: 'bg-warning-light text-warning border-warning/20',
  error: 'bg-error-light text-error border-error/20',
  default: 'bg-neutral-100 text-neutral-600 border-neutral-200',
}

function TimelineItem ({ title, description, timestamp, type = 'default', icon, isLast }) {
  const colors = typeColors[type] || typeColors.default

  return (
    <div className='flex gap-3'>
      <div className='flex flex-col items-center'>
        <div className={`w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0 border ${colors}`}>
          {icon || (
            <div className='w-2 h-2 rounded-full bg-current' />
          )}
        </div>
        {!isLast && (
          <div className='w-px flex-1 bg-neutral-200 my-1' />
        )}
      </div>
      <div className={`pb-4 min-w-0 ${isLast ? '' : ''}`}>
        <div className='text-[13px] font-semibold text-neutral-900'>{title}</div>
        {description && (
          <div className='text-[12px] text-neutral-500 mt-0.5 leading-relaxed'>{description}</div>
        )}
        {timestamp && (
          <div className='text-[11px] text-neutral-400 mt-1'>{timestamp}</div>
        )}
      </div>
    </div>
  )
}

export default function TimelineComponent ({ items = [], maxItems, className }) {
  const displayItems = maxItems ? items.slice(0, maxItems) : items

  if (!displayItems.length) {
    return (
      <div className={`text-[13px] text-neutral-400 text-center py-6 ${className || ''}`}>
        No activity yet
      </div>
    )
  }

  return (
    <div className={className || ''}>
      {displayItems.map((item, index) => (
        <TimelineItem
          key={item.id || index}
          title={item.title}
          description={item.description}
          timestamp={item.timestamp}
          type={item.type}
          icon={item.icon}
          isLast={index === displayItems.length - 1}
        />
      ))}
      {maxItems && items.length > maxItems && (
        <div className='text-[12px] text-brand-600 font-semibold text-center py-2 cursor-pointer hover:text-brand-700'>
          View all {items.length} activities
        </div>
      )}
    </div>
  )
}

const colorMap = {
  blue: 'bg-info-light text-info',
  green: 'bg-success-light text-success',
  amber: 'bg-warning-light text-warning',
  red: 'bg-error-light text-error',
  brand: 'bg-brand-50 text-brand-600',
}

function KPICard({ label, value, icon, color = 'blue', suffix, trend, onClick }) {
  return (
    <div onClick={onClick} className={`bg-surface-base rounded-lg border border-neutral-200 p-4 flex items-center gap-3.5 transition-colors ${onClick ? 'cursor-pointer hover:border-action hover:bg-brand-50/30' : ''}`}>
      <div className={`w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 ${colorMap[color] || colorMap.blue}`}>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          {icon}
        </svg>
      </div>
      <div className="min-w-0">
        <div className="text-[11px] font-semibold text-neutral-400 uppercase tracking-wide">{label}</div>
        <div className="flex items-baseline gap-1.5">
          <div className="text-[20px] font-bold text-neutral-900 font-display leading-tight">
            {value}
            {suffix && <span className="text-[11px] text-neutral-400 font-body font-medium ml-1">{suffix}</span>}
          </div>
          {trend && (
            <span className={`inline-flex items-center gap-0.5 text-[11px] font-semibold ${
              trend.direction === 'up' ? 'text-green-600' : trend.direction === 'down' ? 'text-red-500' : 'text-neutral-400'
            }`}>
              {trend.direction === 'up' && (
                <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="18 15 12 9 6 15" />
                </svg>
              )}
              {trend.direction === 'down' && (
                <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="6 9 12 15 18 9" />
                </svg>
              )}
              {trend.label}
            </span>
          )}
        </div>
      </div>
    </div>
  )
}

export default function KPIStrip({ items }) {
  return (
    <div className="grid grid-cols-4 gap-4 mb-5 max-lg:grid-cols-2 max-sm:grid-cols-1">
      {items.map((item, i) => (
        <KPICard key={i} {...item} />
      ))}
    </div>
  )
}

export { KPICard }

'use client'

export default function FilterBar({ children, searchPlaceholder = 'Search...', onSearch, value, actions }) {
  return (
    <div className="bg-surface-base rounded-lg border border-neutral-200 p-3 flex items-center gap-3 mb-5 flex-wrap">
      <div className="relative">
        <svg
          width="14"
          height="14"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400"
        >
          <circle cx="11" cy="11" r="8" />
          <line x1="21" y1="21" x2="16.65" y2="16.65" />
        </svg>
        <input
          type="text"
          placeholder={searchPlaceholder}
          value={value ?? ''}
          onChange={(e) => onSearch?.(e.target.value)}
          className="w-[260px] bg-neutral-50 border border-neutral-200 rounded-md py-2 pl-9 pr-3 text-[13px] text-neutral-700 outline-none font-body placeholder:text-neutral-400 focus:border-action focus:ring-1 focus:ring-action/20 transition-colors"
        />
      </div>
      {children && (
        <>
          <div className="w-px h-7 bg-neutral-200" />
          {children}
        </>
      )}
      {actions && (
        <div className="ml-auto flex items-center gap-2">
          {actions}
        </div>
      )}
    </div>
  )
}

function StatusTabs({ tabs, active, onChange }) {
  return (
    <div className="flex items-center gap-1">
      {tabs.map((tab) => (
        <button
          key={tab.value}
          onClick={() => onChange?.(tab.value)}
          className={`px-3 py-1.5 rounded-md text-[12px] font-semibold cursor-pointer transition-colors ${
            active === tab.value
              ? 'bg-brand-600 text-white'
              : 'bg-neutral-100 text-neutral-600 hover:bg-neutral-200'
          }`}
        >
          {tab.label}
          {tab.count !== undefined && (
            <span className={`ml-1.5 text-[10px] px-1 py-px rounded-[8px] ${
              active === tab.value ? 'bg-white/20' : 'bg-neutral-200'
            }`}>
              {tab.count}
            </span>
          )}
        </button>
      ))}
    </div>
  )
}

function FilterSelect({ options, defaultValue, value, onChange, label }) {
  return (
    <select
      aria-label={label || options?.[0]?.label || 'Filter'}
      value={value !== undefined ? value : undefined}
      defaultValue={value !== undefined ? undefined : defaultValue}
      onChange={(e) => onChange?.(e.target.value)}
      className="h-[34px] bg-neutral-50 border border-neutral-200 rounded-md px-3 pr-7 text-[12px] font-medium text-neutral-600 outline-none cursor-pointer appearance-none font-body bg-[url('data:image/svg+xml;charset=utf-8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%2212%22%20height%3D%2212%22%20viewBox%3D%220%200%2024%2024%22%20fill%3D%22none%22%20stroke%3D%22%23A3A9A7%22%20stroke-width%3D%222.5%22%3E%3Cpolyline%20points%3D%226%209%2012%2015%2018%209%22%2F%3E%3C%2Fsvg%3E')] bg-[length:12px] bg-[right_8px_center] bg-no-repeat focus:border-action"
    >
      {options.map((opt) => (
        <option key={opt.value} value={opt.value}>{opt.label}</option>
      ))}
    </select>
  )
}

export { StatusTabs, FilterSelect }

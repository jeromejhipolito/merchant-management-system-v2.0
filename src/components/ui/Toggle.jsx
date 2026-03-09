'use client'

export default function Toggle({ enabled, onToggle }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={enabled}
      onClick={onToggle}
      className={`w-9 h-5 rounded-[10px] relative cursor-pointer transition-colors duration-200 flex-shrink-0 ${
        enabled ? 'bg-action' : 'bg-neutral-300'
      }`}
    >
      <span
        className={`absolute w-3.5 h-3.5 bg-white rounded-full top-[3px] left-[3px] transition-transform duration-200 shadow-[0_1px_3px_rgba(0,0,0,0.2)] ${
          enabled ? 'translate-x-4' : ''
        }`}
      />
    </button>
  )
}

export function ToggleRow({ label, subtitle, enabled, onToggle }) {
  return (
    <div className="flex items-center justify-between py-2.5 border-b border-neutral-100 last:border-b-0">
      <div>
        <div className="text-[13px] font-medium text-neutral-700">{label}</div>
        {subtitle && <div className="text-[11px] text-neutral-400 mt-px">{subtitle}</div>}
      </div>
      <Toggle enabled={enabled} onToggle={onToggle} />
    </div>
  )
}

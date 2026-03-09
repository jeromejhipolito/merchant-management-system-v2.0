'use client'

export default function Checkbox({ label, checked, onChange }) {
  return (
    <label className="flex items-center gap-[9px] cursor-pointer">
      <div
        onClick={onChange}
        className={`w-4 h-4 border-[1.5px] rounded flex-shrink-0 flex items-center justify-center transition-all duration-150 ${
          checked
            ? 'bg-action border-action'
            : 'border-neutral-300'
        }`}
      >
        {checked && (
          <svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="3">
            <polyline points="20 6 9 17 4 12" />
          </svg>
        )}
      </div>
      <span className="text-[13px] text-neutral-700">{label}</span>
    </label>
  )
}

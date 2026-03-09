'use client'

function Chip({ label, onRemove }) {
  return (
    <div className="bg-action-light text-brand-700 text-[11px] font-semibold py-0.5 px-2 rounded-[20px] flex items-center gap-1">
      {label}
      <span onClick={onRemove} className="cursor-pointer opacity-60 hover:opacity-100">
        &times;
      </span>
    </div>
  )
}

export default function ChipsInput({ chips = [], onRemove, placeholder }) {
  return (
    <div className="border-[1.5px] border-neutral-200 rounded-md py-1.5 px-2.5 min-h-[38px] flex flex-wrap gap-[5px] items-center cursor-text transition-all duration-150 focus-within:border-action focus-within:shadow-[0_0_0_3px_rgba(79,169,104,0.15)]">
      {chips.map((chip, i) => (
        <Chip key={i} label={chip} onRemove={() => onRemove?.(i)} />
      ))}
      {chips.length === 0 && (
        <span className="text-[13px] text-neutral-400">{placeholder}</span>
      )}
    </div>
  )
}

export default function FormField({ label, required, helper, error, children }) {
  return (
    <div className="flex flex-col">
      {label && (
        <label className="text-[13px] font-semibold text-neutral-700 mb-1.5 flex items-center gap-1">
          {label}
          {required && <span className="text-error ml-px">*</span>}
        </label>
      )}
      {children}
      {error && (
        <span className="text-[11px] text-error mt-1" role="alert">{error}</span>
      )}
      {!error && helper && (
        <span className="text-[11px] text-neutral-400 mt-1">{helper}</span>
      )}
    </div>
  )
}

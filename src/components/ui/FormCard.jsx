export default function FormCard({ icon, title, children }) {
  return (
    <div className="bg-surface-base border border-neutral-200 rounded-lg p-6 shadow-sm">
      <div className="font-display text-[15px] font-semibold text-neutral-900 mb-[18px] flex items-center gap-2">
        <div className="w-7 h-7 bg-action-light rounded-sm flex items-center justify-center text-action">
          {icon}
        </div>
        {title}
      </div>
      {children}
    </div>
  )
}

export default function PageHeader({ title, subtitle, children }) {
  return (
    <div className="flex items-center justify-between mb-6">
      <div>
        <h1 className="font-display text-[22px] font-bold text-neutral-900 mb-0.5">{title}</h1>
        {subtitle && <p className="text-[13px] text-neutral-500">{subtitle}</p>}
      </div>
      {children && <div className="flex items-center gap-2.5">{children}</div>}
    </div>
  )
}

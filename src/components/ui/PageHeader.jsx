export default function PageHeader({ title, subtitle, children }) {
  return (
    <div className="flex items-center justify-between mb-6">
      <div>
        <h1 className="font-display text-[22px] font-bold text-neutral-900 mb-0.5">{title}</h1>
        {subtitle && <h2 className="text-[13px] text-neutral-600 font-normal m-0">{subtitle}</h2>}
      </div>
      {children && <div className="flex items-center gap-2.5">{children}</div>}
    </div>
  )
}

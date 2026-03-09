export default function CouponPreview({ merchant, code, title, amount, amountLabel, validRange, usageLimit }) {
  return (
    <div className="bg-gradient-to-br from-brand-700 to-brand-600 rounded-lg p-5 text-white relative overflow-hidden">
      <div className="absolute -top-5 -right-5 w-[100px] h-[100px] bg-white/[0.06] rounded-full" />
      <div className="absolute -bottom-[30px] -left-2.5 w-20 h-20 bg-white/[0.04] rounded-full" />
      <div className="relative z-10">
        <div className="text-[11px] font-semibold opacity-70 uppercase tracking-[0.06em] mb-1.5">
          {merchant || 'B-Ticket Promo'}
        </div>
        <div className="flex items-baseline gap-2 mb-1">
          <div className="text-[28px] font-bold text-brand-200">{amount || '—'}</div>
          <div className="text-[11px] opacity-70">{amountLabel || 'OFF'}</div>
        </div>
        <div className="text-sm font-semibold mb-2.5">{title || 'Coupon Title'}</div>
        <hr className="border-0 border-t border-dashed border-white/25 my-3" />
        <div className="mb-2">
          <div className="text-[10px] opacity-50 mb-[3px] tracking-[0.04em] uppercase">Coupon Code</div>
          <div className="font-mono text-xl font-bold tracking-[0.12em]">{code || '—'}</div>
        </div>
        <div className="flex justify-between text-[11px] opacity-70">
          <span>{validRange || 'Set validity dates'}</span>
          <span>{usageLimit || '—'}</span>
        </div>
      </div>
    </div>
  )
}

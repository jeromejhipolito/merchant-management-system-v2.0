import { useMemo } from 'react'

function formatCurrency (value) {
  const num = Number(value)
  if (!num || isNaN(num)) return null
  return `\u20B1${num.toLocaleString('en-PH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
}

function calcDuration (start, end) {
  if (!start || !end) return null
  const diff = new Date(end) - new Date(start)
  if (diff <= 0) return null
  return Math.ceil(diff / (1000 * 60 * 60 * 24))
}

export default function AdSummary ({ merchantName, placementName, startDate, endDate, dailyBudget, totalBudget }) {
  const duration = useMemo(() => calcDuration(startDate, endDate), [startDate, endDate])

  const rows = [
    { label: 'Merchant', value: merchantName || '\u2014' },
    { label: 'Placement', value: placementName, highlight: true },
    { label: 'Duration', value: duration ? `${duration} days` : '\u2014' },
    { label: 'Daily Budget', value: formatCurrency(dailyBudget) || '\u2014' },
    { label: 'Total Budget', value: formatCurrency(totalBudget) || '\u2014' },
  ]

  return (
    <div className='bg-white border border-neutral-200 rounded-lg shadow-sm px-4 py-4 mt-4'>
      <h3 className='text-[13px] font-semibold text-neutral-700 mb-3 uppercase tracking-wide'>Ad Summary</h3>
      <div className='flex flex-col gap-2'>
        {rows.map((row) => (
          <div key={row.label} className='flex items-center justify-between text-[13px]'>
            <span className='text-neutral-500'>{row.label}</span>
            <span className={row.highlight && row.value ? 'text-brand-600 font-medium' : 'text-neutral-800 font-medium'}>
              {row.value || '\u2014'}
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}

export default function SummaryCard({ rows = [] }) {
  return (
    <div className="bg-neutral-50 border border-neutral-200 rounded-lg p-4">
      {rows.map((row, i) => (
        <div
          key={i}
          className="flex justify-between items-center py-1.5 border-b border-neutral-200 last:border-b-0"
        >
          <span className="text-xs text-neutral-500">{row.label}</span>
          <span className={`text-xs font-semibold ${row.highlight ? 'text-action text-sm' : 'text-neutral-800'}`}>
            {row.value}
          </span>
        </div>
      ))}
    </div>
  )
}

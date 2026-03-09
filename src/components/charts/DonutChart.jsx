'use client'

import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts'

const DEFAULT_COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#3b82f6']

function CustomTooltip ({ active, payload }) {
  if (!active || !payload || !payload.length) return null
  const entry = payload[0]
  return (
    <div className='bg-white border border-neutral-200 rounded-lg shadow-lg px-3 py-2'>
      <div className='text-[12px] font-semibold text-neutral-700'>{entry.name}</div>
      <div className='text-[13px] font-bold text-neutral-900'>{entry.value?.toLocaleString()}</div>
    </div>
  )
}

export default function DonutChart ({
  data = [],
  nameKey = 'name',
  valueKey = 'value',
  colors = DEFAULT_COLORS,
  height = 220,
  showLegend = true
}) {
  const total = data.reduce((sum, item) => sum + (item[valueKey] || 0), 0)

  return (
    <div>
      <div className='flex items-center justify-center'>
        <ResponsiveContainer width='100%' height={height}>
          <PieChart>
            <Pie
              data={data}
              cx='50%'
              cy='50%'
              innerRadius={60}
              outerRadius={80}
              paddingAngle={3}
              dataKey={valueKey}
              nameKey={nameKey}
            >
              {data.map((entry, index) => (
                <Cell
                  key={`cell-${index}`}
                  fill={colors[index % colors.length]}
                  stroke='none'
                />
              ))}
            </Pie>
            <Tooltip content={<CustomTooltip />} />
          </PieChart>
        </ResponsiveContainer>
      </div>
      {showLegend && (
        <div className='grid grid-cols-2 gap-x-4 gap-y-2 mt-2'>
          {data.map((entry, index) => {
            const pct = total > 0 ? ((entry[valueKey] / total) * 100).toFixed(1) : 0
            return (
              <div key={index} className='flex items-center gap-2'>
                <div
                  className='w-2.5 h-2.5 rounded-full flex-shrink-0'
                  style={{ backgroundColor: colors[index % colors.length] }}
                />
                <span className='text-[11px] text-neutral-500 truncate'>{entry[nameKey]}</span>
                <span className='text-[11px] font-semibold text-neutral-700 ml-auto'>{pct}%</span>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

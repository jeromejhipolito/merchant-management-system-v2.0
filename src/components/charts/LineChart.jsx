'use client'

import { useState } from 'react'
import {
  ResponsiveContainer,
  LineChart as RLineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Area,
  AreaChart,
  defs,
  linearGradient,
  stop
} from 'recharts'

const TABS = ['D', 'W', 'M', 'Y']

function CustomTooltip ({ active, payload, label }) {
  if (!active || !payload || !payload.length) return null
  return (
    <div className='bg-white border border-neutral-200 rounded-lg shadow-lg px-3 py-2'>
      <div className='text-[11px] text-neutral-400 mb-1'>{label}</div>
      {payload.map((entry, i) => (
        <div key={i} className='text-[13px] font-semibold' style={{ color: entry.color }}>
          {entry.value?.toLocaleString()}
        </div>
      ))}
    </div>
  )
}

export default function LineChart ({
  data = [],
  xKey = 'date',
  yKey = 'value',
  color = '#6366f1',
  height = 200,
  showGrid = true,
  tabs,
  onTabChange,
  activeTab
}) {
  const [localTab, setLocalTab] = useState(tabs?.[0] || 'D')
  const currentTab = activeTab || localTab
  const gradientId = `gradient-${yKey}`

  function handleTabChange (tab) {
    setLocalTab(tab)
    onTabChange?.(tab)
  }

  return (
    <div>
      {tabs && (
        <div className='flex items-center gap-1 mb-3 justify-end'>
          {TABS.map((tab) => (
            <button
              key={tab}
              onClick={() => handleTabChange(tab)}
              className={`px-2.5 py-1 text-[11px] font-semibold rounded-md transition-colors ${
                currentTab === tab
                  ? 'bg-brand-600 text-white'
                  : 'bg-neutral-100 text-neutral-500 hover:bg-neutral-200'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      )}
      <ResponsiveContainer width='100%' height={height}>
        <AreaChart data={data} margin={{ top: 4, right: 4, bottom: 0, left: -20 }}>
          <defs>
            <linearGradient id={gradientId} x1='0' y1='0' x2='0' y2='1'>
              <stop offset='5%' stopColor={color} stopOpacity={0.15} />
              <stop offset='95%' stopColor={color} stopOpacity={0} />
            </linearGradient>
          </defs>
          {showGrid && (
            <CartesianGrid strokeDasharray='3 3' stroke='#f0f0f0' vertical={false} />
          )}
          <XAxis
            dataKey={xKey}
            tick={{ fontSize: 11, fill: '#9ca3af' }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            tick={{ fontSize: 11, fill: '#9ca3af' }}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip content={<CustomTooltip />} />
          <Area
            type='monotone'
            dataKey={yKey}
            stroke={color}
            strokeWidth={2}
            fill={`url(#${gradientId})`}
            dot={false}
            activeDot={{ r: 4, fill: color, strokeWidth: 2, stroke: '#fff' }}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  )
}

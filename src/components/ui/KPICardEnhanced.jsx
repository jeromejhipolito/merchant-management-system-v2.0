'use client'

import { AreaChart, Area, ResponsiveContainer } from 'recharts'

const colorMap = {
  blue: { card: 'bg-info-light text-info', text: '#3b82f6' },
  green: { card: 'bg-success-light text-success', text: '#10b981' },
  amber: { card: 'bg-warning-light text-warning', text: '#f59e0b' },
  red: { card: 'bg-error-light text-error', text: '#ef4444' },
  brand: { card: 'bg-brand-50 text-brand-600', text: '#6366f1' },
}

function MiniSparkline ({ data = [], color = '#6366f1' }) {
  if (!data.length) return null
  const chartData = data.map((v, i) => ({ i, v }))
  return (
    <ResponsiveContainer width={60} height={28}>
      <AreaChart data={chartData} margin={{ top: 2, right: 0, bottom: 0, left: 0 }}>
        <defs>
          <linearGradient id={`spark-${color.replace('#', '')}`} x1='0' y1='0' x2='0' y2='1'>
            <stop offset='5%' stopColor={color} stopOpacity={0.3} />
            <stop offset='95%' stopColor={color} stopOpacity={0} />
          </linearGradient>
        </defs>
        <Area
          type='monotone'
          dataKey='v'
          stroke={color}
          strokeWidth={1.5}
          fill={`url(#spark-${color.replace('#', '')})`}
          dot={false}
        />
      </AreaChart>
    </ResponsiveContainer>
  )
}

export default function KPICardEnhanced ({
  label,
  value,
  suffix,
  trend,
  sparklineData = [],
  color = 'blue',
  icon
}) {
  const colors = colorMap[color] || colorMap.blue
  const isUp = trend?.direction === 'up'
  const isDown = trend?.direction === 'down'

  return (
    <div className='bg-surface-base rounded-lg border border-neutral-200 p-4'>
      <div className='flex items-start justify-between mb-2'>
        <div className={`w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0 ${colors.card}`}>
          {icon ? (
            <svg width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2' strokeLinecap='round' strokeLinejoin='round'>
              {icon}
            </svg>
          ) : (
            <div className='w-3 h-3 rounded-full bg-current opacity-60' />
          )}
        </div>
        {sparklineData.length > 0 && (
          <MiniSparkline data={sparklineData} color={colors.text} />
        )}
      </div>
      <div className='text-[11px] font-semibold text-neutral-400 uppercase tracking-wide mb-0.5'>{label}</div>
      <div className='flex items-end gap-2'>
        <div className='text-[20px] font-bold text-neutral-900 font-display leading-tight'>
          {value}
          {suffix && <span className='text-[11px] text-neutral-400 font-body font-medium ml-1'>{suffix}</span>}
        </div>
        {trend && (
          <div className={`flex items-center gap-0.5 text-[11px] font-semibold mb-0.5 ${
            isUp ? 'text-success' : isDown ? 'text-error' : 'text-neutral-400'
          }`}>
            {isUp && (
              <svg width='10' height='10' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2.5'>
                <polyline points='18 15 12 9 6 15' />
              </svg>
            )}
            {isDown && (
              <svg width='10' height='10' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2.5'>
                <polyline points='6 9 12 15 18 9' />
              </svg>
            )}
            {trend.value}
          </div>
        )}
      </div>
    </div>
  )
}

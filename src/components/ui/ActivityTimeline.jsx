'use client'

import useSWR from 'swr'
import { useState } from 'react'
import { ENDPOINTS } from '@/lib/endpoints'

const EVENT_CONFIG = {
  created: { label: 'Created', color: 'bg-success-light text-success border-success/20', type: 'success' },
  updated: { label: 'Updated', color: 'bg-info-light text-info border-info/20', type: 'info' },
  deleted: { label: 'Deleted', color: 'bg-error-light text-error border-error/20', type: 'error' },
}

function formatTimestamp (dateStr) {
  if (!dateStr) return '—'
  const d = new Date(dateStr)
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' })
}

function formatFieldName (key) {
  return key
    .replace(/_/g, ' ')
    .replace(/\bid\b/g, 'ID')
    .replace(/\b\w/g, c => c.toUpperCase())
}

function ChangeDiff ({ properties }) {
  const oldValues = properties?.old || {}
  const newValues = properties?.attributes || {}
  const keys = [...new Set([...Object.keys(oldValues), ...Object.keys(newValues)])]
    .filter(k => k !== 'updated_at' && k !== 'created_at')

  if (keys.length === 0) return null

  return (
    <div className='mt-2 bg-neutral-50 rounded-lg border border-neutral-100 p-3'>
      <div className='text-[11px] font-semibold text-neutral-400 uppercase tracking-wide mb-2'>Changes</div>
      <div className='flex flex-col gap-1.5'>
        {keys.map(key => (
          <div key={key} className='flex items-start gap-2 text-[12px]'>
            <span className='font-medium text-neutral-500 min-w-[120px] flex-shrink-0'>{formatFieldName(key)}</span>
            {oldValues[key] !== undefined && (
              <span className='text-red-500 line-through break-all'>{String(oldValues[key] ?? '—')}</span>
            )}
            {oldValues[key] !== undefined && newValues[key] !== undefined && (
              <span className='text-neutral-300'>→</span>
            )}
            {newValues[key] !== undefined && (
              <span className='text-success font-medium break-all'>{String(newValues[key] ?? '—')}</span>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}

function ActivityItem ({ activity, isLast }) {
  const [expanded, setExpanded] = useState(false)
  const config = EVENT_CONFIG[activity.event] || { label: activity.event, color: 'bg-neutral-100 text-neutral-600 border-neutral-200', type: 'default' }
  const hasChanges = activity.properties?.old || activity.properties?.attributes

  return (
    <div className='flex gap-3'>
      <div className='flex flex-col items-center'>
        <div className={`w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0 border ${config.color}`}>
          <div className='w-2 h-2 rounded-full bg-current' />
        </div>
        {!isLast && <div className='w-px flex-1 bg-neutral-200 my-1' />}
      </div>
      <div className='pb-4 min-w-0 flex-1'>
        <div className='flex items-center gap-2'>
          <span className='text-[13px] font-semibold text-neutral-900'>
            {activity.causer_name || 'System'}
          </span>
          <span className={`text-[10px] font-semibold px-1.5 py-0.5 rounded-full border ${config.color}`}>
            {config.label}
          </span>
        </div>
        <div className='text-[12px] text-neutral-500 mt-0.5'>
          {activity.description || `${config.label} ${activity.subject_label || activity.subject_type?.split('\\').pop() || 'record'}`}
        </div>
        {activity.causer_email && (
          <div className='text-[11px] text-neutral-400 mt-0.5'>{activity.causer_email}</div>
        )}
        <div className='text-[11px] text-neutral-400 mt-1'>{formatTimestamp(activity.created_at)}</div>
        {hasChanges && (
          <button
            type='button'
            onClick={() => setExpanded(!expanded)}
            className='text-[11px] font-semibold text-brand-600 hover:text-brand-700 bg-transparent border-none cursor-pointer p-0 mt-1'
          >
            {expanded ? 'Hide changes' : 'View changes'}
          </button>
        )}
        {expanded && hasChanges && <ChangeDiff properties={activity.properties} />}
      </div>
    </div>
  )
}

export default function ActivityTimeline ({ modelType, modelId, maxItems }) {
  const endpoint = modelType && modelId ? ENDPOINTS.activityLogs.forModel(modelType, modelId) : null
  const { data, isLoading } = useSWR(endpoint)

  const activities = (data?.data || data || []).map(item => {
    if (item.attributes) return { id: item.id, ...item.attributes }
    return item
  })

  const displayItems = maxItems ? activities.slice(0, maxItems) : activities

  if (isLoading) {
    return (
      <div className='animate-pulse space-y-4 py-4'>
        {[1, 2, 3].map(i => (
          <div key={i} className='flex gap-3'>
            <div className='w-7 h-7 rounded-full bg-neutral-200 flex-shrink-0' />
            <div className='flex-1 space-y-2'>
              <div className='h-3 w-40 bg-neutral-200 rounded' />
              <div className='h-2.5 w-64 bg-neutral-100 rounded' />
              <div className='h-2 w-24 bg-neutral-100 rounded' />
            </div>
          </div>
        ))}
      </div>
    )
  }

  if (!displayItems.length) {
    return (
      <div className='text-[13px] text-neutral-400 text-center py-8'>
        <svg width='24' height='24' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='1.5' className='mx-auto mb-2 text-neutral-300'>
          <circle cx='12' cy='12' r='10' /><polyline points='12 6 12 12 16 14' />
        </svg>
        No activity recorded yet
      </div>
    )
  }

  return (
    <div>
      {displayItems.map((activity, index) => (
        <ActivityItem
          key={activity.id || index}
          activity={activity}
          isLast={index === displayItems.length - 1}
        />
      ))}
      {maxItems && activities.length > maxItems && (
        <div className='text-[12px] text-neutral-400 text-center pt-2'>
          Showing {maxItems} of {activities.length} activities
        </div>
      )}
    </div>
  )
}

'use client'

import { useState } from 'react'
import {
  format,
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  eachDayOfInterval,
  isSameDay,
  isSameMonth,
  addMonths,
  subMonths,
  addWeeks,
  subWeeks,
  addDays,
  subDays,
  isToday
} from 'date-fns'

const VIEW_TABS = ['day', 'week', 'month']

function MonthView ({ currentDate, events, onDateSelect }) {
  const start = startOfWeek(startOfMonth(currentDate))
  const end = endOfWeek(endOfMonth(currentDate))
  const days = eachDayOfInterval({ start, end })
  const weeks = []
  for (let i = 0; i < days.length; i += 7) weeks.push(days.slice(i, i + 7))

  return (
    <div role='grid'>
      <div className='grid grid-cols-7 mb-1' role='row'>
        {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map(d => (
          <div key={d} role='columnheader' className='text-center text-[10px] font-semibold text-neutral-400 py-1'>{d}</div>
        ))}
      </div>
      {weeks.map((week, wi) => (
        <div key={wi} className='grid grid-cols-7' role='row'>
          {week.map((day, di) => {
            const dayEvents = events.filter(e => isSameDay(new Date(e.date), day))
            const inMonth = isSameMonth(day, currentDate)
            const today = isToday(day)
            return (
              <div key={di} role='gridcell'>
              <button
                onClick={() => onDateSelect?.(day)}
                aria-current={today ? 'date' : undefined}
                aria-label={format(day, 'MMMM d, yyyy')}
                className={`w-full min-h-[44px] h-11 flex flex-col items-center justify-start pt-1 gap-0.5 rounded-lg transition-colors text-[12px] font-semibold ${
                  today
                    ? 'bg-brand-600 text-white'
                    : inMonth
                      ? 'text-neutral-700 hover:bg-neutral-100'
                      : 'text-neutral-300'
                }`}
              >
                {format(day, 'd')}
                {dayEvents.length > 0 && (
                  <div className='flex gap-0.5'>
                    {dayEvents.slice(0, 3).map((ev, i) => (
                      <div
                        key={i}
                        className='w-1 h-1 rounded-full'
                        style={{ backgroundColor: ev.color || (today ? '#fff' : '#6366f1') }}
                      />
                    ))}
                  </div>
                )}
              </button>
              </div>
            )
          })}
        </div>
      ))}
    </div>
  )
}

function WeekView ({ currentDate, events, onDateSelect }) {
  const start = startOfWeek(currentDate)
  const days = eachDayOfInterval({ start, end: endOfWeek(currentDate) })

  return (
    <div className='grid grid-cols-7 gap-1'>
      {days.map((day, i) => {
        const dayEvents = events.filter(e => isSameDay(new Date(e.date), day))
        const today = isToday(day)
        return (
          <div key={i} className='flex flex-col items-center gap-1'>
            <div className='text-[10px] font-semibold text-neutral-400'>{format(day, 'EEE')}</div>
            <button
              onClick={() => onDateSelect?.(day)}
              className={`w-11 h-11 min-w-[44px] min-h-[44px] rounded-full text-[13px] font-bold transition-colors ${
                today ? 'bg-brand-600 text-white' : 'text-neutral-700 hover:bg-neutral-100'
              }`}
            >
              {format(day, 'd')}
            </button>
            <div className='flex flex-col gap-1 w-full'>
              {dayEvents.slice(0, 2).map((ev, j) => (
                <div
                  key={j}
                  className='text-[10px] font-medium rounded px-1 py-0.5 truncate'
                  style={{ backgroundColor: `${ev.color || '#6366f1'}20`, color: ev.color || '#6366f1' }}
                >
                  {ev.title}
                </div>
              ))}
            </div>
          </div>
        )
      })}
    </div>
  )
}

function DayView ({ currentDate, events, onDateSelect }) {
  const dayEvents = events.filter(e => isSameDay(new Date(e.date), currentDate))
  const hours = Array.from({ length: 12 }, (_, i) => i + 8)

  return (
    <div>
      <div className='text-center mb-4'>
        <div className='text-[16px] font-bold text-neutral-900'>{format(currentDate, 'EEEE')}</div>
        <div className='text-[13px] text-neutral-500'>{format(currentDate, 'MMMM d, yyyy')}</div>
      </div>
      <div className='space-y-1'>
        {hours.map(h => {
          const hourEvents = dayEvents.filter(e => {
            const d = new Date(e.date)
            return d.getHours() === h
          })
          return (
            <div key={h} className='flex items-start gap-2 min-h-[36px]'>
              <div className='text-[11px] text-neutral-400 w-10 pt-0.5 flex-shrink-0 text-right'>
                {h > 12 ? `${h - 12}pm` : h === 12 ? '12pm' : `${h}am`}
              </div>
              <div className='flex-1 border-t border-neutral-100 pt-1 flex flex-col gap-1'>
                {hourEvents.map((ev, i) => (
                  <div
                    key={i}
                    className='rounded-md px-2 py-1 text-[12px] font-semibold'
                    style={{ backgroundColor: `${ev.color || '#6366f1'}20`, color: ev.color || '#6366f1' }}
                  >
                    {ev.title}
                  </div>
                ))}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

export default function CalendarWidget ({
  events = [],
  onDateSelect,
  view: controlledView,
  onViewChange,
  initialDate
}) {
  const [currentDate, setCurrentDate] = useState(initialDate || new Date())
  const [localView, setLocalView] = useState('month')
  const view = controlledView || localView

  function handleViewChange (v) {
    setLocalView(v)
    onViewChange?.(v)
  }

  function goBack () {
    if (view === 'month') setCurrentDate(d => subMonths(d, 1))
    else if (view === 'week') setCurrentDate(d => subWeeks(d, 1))
    else setCurrentDate(d => subDays(d, 1))
  }

  function goForward () {
    if (view === 'month') setCurrentDate(d => addMonths(d, 1))
    else if (view === 'week') setCurrentDate(d => addWeeks(d, 1))
    else setCurrentDate(d => addDays(d, 1))
  }

  function getTitle () {
    if (view === 'month') return format(currentDate, 'MMMM yyyy')
    if (view === 'week') return `Week of ${format(startOfWeek(currentDate), 'MMM d')}`
    return format(currentDate, 'MMMM d, yyyy')
  }

  return (
    <div className='bg-surface-base rounded-xl border border-neutral-200 p-4 max-w-full overflow-hidden'>
      <div className='flex flex-wrap items-center justify-between gap-2 mb-4'>
        <div className='flex items-center gap-2'>
          <button
            onClick={goBack}
            className='min-w-[44px] min-h-[44px] w-11 h-11 rounded-lg bg-neutral-100 hover:bg-neutral-200 flex items-center justify-center transition-colors'
          >
            <svg width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2.5'>
              <polyline points='15 18 9 12 15 6' />
            </svg>
          </button>
          <span className='text-[13px] font-bold text-neutral-900 min-w-[100px] text-center'>{getTitle()}</span>
          <button
            onClick={goForward}
            className='min-w-[44px] min-h-[44px] w-11 h-11 rounded-lg bg-neutral-100 hover:bg-neutral-200 flex items-center justify-center transition-colors'
          >
            <svg width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2.5'>
              <polyline points='9 18 15 12 9 6' />
            </svg>
          </button>
        </div>
        <div className='flex gap-1'>
          {VIEW_TABS.map(v => (
            <button
              key={v}
              onClick={() => handleViewChange(v)}
              className={`min-h-[44px] px-3 py-2 rounded-md text-[11px] font-semibold capitalize transition-colors ${
                view === v ? 'bg-brand-600 text-white' : 'bg-neutral-100 text-neutral-500 hover:bg-neutral-200'
              }`}
            >
              {v}
            </button>
          ))}
        </div>
      </div>

      {view === 'month' && <MonthView currentDate={currentDate} events={events} onDateSelect={onDateSelect} />}
      {view === 'week' && <WeekView currentDate={currentDate} events={events} onDateSelect={onDateSelect} />}
      {view === 'day' && <DayView currentDate={currentDate} events={events} onDateSelect={onDateSelect} />}
    </div>
  )
}

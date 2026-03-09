'use client'

import * as Accordion from '@radix-ui/react-accordion'

function ChevronIcon () {
  return (
    <svg width='14' height='14' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2' strokeLinecap='round' strokeLinejoin='round' className='transition-transform duration-200 group-data-[state=open]:rotate-180'>
      <polyline points='6 9 12 15 18 9' />
    </svg>
  )
}

function AccordionItem ({ value, title, subtitle, icon, children, badge }) {
  return (
    <Accordion.Item value={value} className='border-b border-neutral-100 last:border-b-0'>
      <Accordion.Trigger className='group flex items-center justify-between w-full py-3.5 px-4 text-left bg-transparent border-none cursor-pointer hover:bg-neutral-50 transition-colors rounded-lg'>
        <div className='flex items-center gap-3 min-w-0'>
          {icon && (
            <div className='w-8 h-8 rounded-lg bg-brand-50 text-brand-600 flex items-center justify-center flex-shrink-0'>
              {icon}
            </div>
          )}
          <div className='min-w-0'>
            <div className='text-[13px] font-semibold text-neutral-900 truncate'>{title}</div>
            {subtitle && <div className='text-[11px] text-neutral-500 mt-0.5'>{subtitle}</div>}
          </div>
        </div>
        <div className='flex items-center gap-2 flex-shrink-0 ml-3'>
          {badge && (
            <span className='text-[11px] font-semibold px-2 py-0.5 bg-neutral-100 text-neutral-600 rounded-full'>
              {badge}
            </span>
          )}
          <ChevronIcon />
        </div>
      </Accordion.Trigger>
      <Accordion.Content className='overflow-hidden data-[state=open]:animate-accordion-down data-[state=closed]:animate-accordion-up'>
        <div className='px-4 pb-4 pt-1'>
          {children}
        </div>
      </Accordion.Content>
    </Accordion.Item>
  )
}

export default function AccordionPanel ({ items = [], type = 'single', defaultValue, className }) {
  return (
    <Accordion.Root
      type={type}
      defaultValue={defaultValue}
      collapsible={type === 'single'}
      className={`bg-white border border-neutral-200 rounded-xl overflow-hidden ${className || ''}`}
    >
      {items.map((item) => (
        <AccordionItem
          key={item.value}
          value={item.value}
          title={item.title}
          subtitle={item.subtitle}
          icon={item.icon}
          badge={item.badge}
        >
          {item.content}
        </AccordionItem>
      ))}
    </Accordion.Root>
  )
}

export { AccordionItem }

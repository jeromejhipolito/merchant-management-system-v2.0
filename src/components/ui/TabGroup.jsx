'use client'

import { useState } from 'react'

export default function TabGroup({ tabs, defaultTab }) {
  const [active, setActive] = useState(defaultTab || tabs[0]?.key)
  const activeTab = tabs.find((t) => t.key === active)

  return (
    <div>
      <div className="flex items-center gap-0 border-b border-neutral-200 mb-5">
        {tabs.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActive(tab.key)}
            className={`px-4 py-2.5 text-[13px] font-semibold cursor-pointer transition-colors relative ${
              active === tab.key
                ? 'text-brand-600'
                : 'text-neutral-400 hover:text-neutral-600'
            }`}
          >
            {tab.label}
            {active === tab.key && (
              <span className="absolute bottom-0 left-0 right-0 h-[2px] bg-brand-600 rounded-t" />
            )}
          </button>
        ))}
      </div>
      {activeTab?.content}
    </div>
  )
}

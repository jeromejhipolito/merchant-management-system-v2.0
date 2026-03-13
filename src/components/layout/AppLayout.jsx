'use client'

import { useState } from 'react'
import Sidebar from './Sidebar'
import Topbar from './Topbar'

export default function AppLayout ({ children, breadcrumbs }) {
  const [mobileOpen, setMobileOpen] = useState(false)

  return (
    <div className='flex min-h-screen'>
      <Sidebar mobileOpen={mobileOpen} onClose={() => setMobileOpen(false)} />
      <div className='max-lg:ml-0 ml-[240px] flex-1 flex flex-col min-h-screen overflow-x-hidden'>
        <Topbar breadcrumbs={breadcrumbs} onMenuToggle={() => setMobileOpen(prev => !prev)} />
        <main className='p-4 lg:p-8 flex-1'>
          {children}
        </main>
      </div>
    </div>
  )
}

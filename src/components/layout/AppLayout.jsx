'use client'

import { useState } from 'react'
import Sidebar from './Sidebar'
import Topbar from './Topbar'

export default function AppLayout ({ children, breadcrumbs }) {
  const [mobileOpen, setMobileOpen] = useState(false)

  return (
    <div className='flex min-h-screen'>
      <a
        href='#main-content'
        className='absolute w-px h-px p-0 -m-px overflow-hidden whitespace-nowrap border-0 focus:static focus:w-auto focus:h-auto focus:p-0 focus:m-0 focus:overflow-visible focus:whitespace-normal focus:bg-white focus:px-4 focus:py-2 focus:rounded-lg focus:shadow-lg focus:text-brand-600 focus:font-semibold focus:z-50'
      >
        Skip to main content
      </a>
      <Sidebar mobileOpen={mobileOpen} onClose={() => setMobileOpen(false)} />
      <div className='max-lg:ml-0 ml-[240px] flex-1 flex flex-col min-h-screen overflow-x-hidden'>
        <Topbar breadcrumbs={breadcrumbs} onMenuToggle={() => setMobileOpen(prev => !prev)} />
        <main id='main-content' tabIndex='-1' className='p-4 lg:p-8 flex-1 outline-none'>
          {children}
        </main>
      </div>
    </div>
  )
}

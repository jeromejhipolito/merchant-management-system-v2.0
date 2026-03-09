import Sidebar from './Sidebar'
import Topbar from './Topbar'

export default function AppLayout ({ children, breadcrumbs }) {
  return (
    <div className='flex min-h-screen'>
      <Sidebar />
      <div className='max-lg:ml-0 ml-[240px] flex-1 flex flex-col min-h-screen overflow-x-hidden'>
        <Topbar breadcrumbs={breadcrumbs} />
        <div className='p-8 flex-1'>
          {children}
        </div>
      </div>
    </div>
  )
}

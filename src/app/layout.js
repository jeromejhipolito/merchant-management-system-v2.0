import './globals.css'
import SWRProvider from '@/lib/swr-config'
import { NuqsAdapter } from 'nuqs/adapters/next/app'

export const metadata = {
  title: 'B-Ticket Merchant Management',
  description: 'Merchant Management System v2',
}

export default function RootLayout ({ children }) {
  return (
    <html lang='en'>
      <body className='antialiased'>
        <NuqsAdapter>
          <SWRProvider>
            {children}
          </SWRProvider>
        </NuqsAdapter>
      </body>
    </html>
  )
}

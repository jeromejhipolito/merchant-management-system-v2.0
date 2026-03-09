export const metadata = {
  title: 'B-Ticket Merchant Platform',
  description: 'Grow your business with B-Ticket — the smart merchant management platform',
}

export default function LandingLayout ({ children }) {
  return (
    <div className='min-h-screen bg-white font-body'>
      {children}
    </div>
  )
}

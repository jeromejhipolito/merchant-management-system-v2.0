export default function FormRow({ cols = 1, children, className = '' }) {
  const colClasses = cols === 2 ? 'grid-cols-2' : 'grid-cols-1'
  return (
    <div className={`grid gap-4 mb-4 last:mb-0 ${colClasses} ${className}`}>
      {children}
    </div>
  )
}

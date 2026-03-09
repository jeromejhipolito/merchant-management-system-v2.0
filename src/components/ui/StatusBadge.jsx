const styles = {
  active: 'bg-success-light text-success',
  pending: 'bg-warning-light text-warning',
  suspended: 'bg-error-light text-error',
  inactive: 'bg-neutral-100 text-neutral-500',
  approved: 'bg-success-light text-success',
  rejected: 'bg-error-light text-error',
  draft: 'bg-neutral-100 text-neutral-500',
  published: 'bg-info-light text-info',
  expired: 'bg-neutral-100 text-neutral-500',
  running: 'bg-success-light text-success',
  paused: 'bg-warning-light text-warning',
  scheduled: 'bg-info-light text-info',
  completed: 'bg-brand-50 text-brand-600',
  locked: 'bg-error-light text-error',
  verified: 'bg-success-light text-success',
}

export default function StatusBadge({ status, label }) {
  const display = label || status
  const key = status?.toLowerCase()
  return (
    <span className={`inline-flex items-center text-[11px] font-semibold px-2 py-[3px] rounded-[10px] capitalize ${styles[key] || styles.inactive}`}>
      {display}
    </span>
  )
}

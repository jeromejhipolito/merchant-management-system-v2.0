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
  under_review: 'bg-info-light text-info',
  deleted: 'bg-error-light text-error',
  ready_for_publish: 'bg-info-light text-info',
  cancelled: 'bg-error-light text-error',
  unclaimed: 'bg-neutral-100 text-neutral-500',
  claimed: 'bg-info-light text-info',
  redeemed: 'bg-success-light text-success',
  expired_validity: 'bg-warning-light text-warning',
}

const statusLabels = {
  running: 'Active',
  scheduled: 'Scheduled',
  expired: 'Expired',
  draft: 'Draft',
  pending: 'Pending',
  under_review: 'Under Review',
  approved: 'Approved',
  paused: 'Paused',
  rejected: 'Rejected',
  deleted: 'Deleted',
  ready_for_publish: 'Ready',
  cancelled: 'Cancelled',
  active: 'Active',
  inactive: 'Inactive',
  suspended: 'Suspended',
  published: 'Published',
  completed: 'Completed',
  locked: 'Locked',
  verified: 'Verified',
  unclaimed: 'Unclaimed',
  claimed: 'Claimed',
  redeemed: 'Redeemed',
  expired_validity: 'Validity Expired',
}

export default function StatusBadge({ status, label }) {
  const raw = typeof status === 'object' && status !== null ? (status.value || status.label || '') : status
  const key = typeof raw === 'string' ? raw.toLowerCase() : ''
  const display = label || statusLabels[key] || (typeof raw === 'string' ? raw.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase()) : raw)
  return (
    <span className={`inline-flex items-center text-[11px] font-semibold px-2 py-[3px] rounded-[10px] ${styles[key] || styles.inactive}`}>
      {display}
    </span>
  )
}

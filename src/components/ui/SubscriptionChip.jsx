const styles = {
  basic: 'bg-neutral-100 text-neutral-600 border-neutral-200',
  pro: 'bg-info-light text-info border-info/20',
  enterprise: 'bg-brand-50 text-brand-600 border-brand-200',
  premium: 'bg-warning-light text-warning border-warning/20',
  free: 'bg-neutral-100 text-neutral-500 border-neutral-200',
}

export default function SubscriptionChip({ plan }) {
  const key = plan?.toLowerCase()
  return (
    <span className={`inline-flex items-center text-[10px] font-semibold px-2 py-[2px] rounded-[6px] border capitalize ${styles[key] || styles.basic}`}>
      {plan}
    </span>
  )
}

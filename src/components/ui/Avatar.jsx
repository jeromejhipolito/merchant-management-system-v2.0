const gradients = [
  'from-brand-400 to-brand-600',
  'from-action to-brand-400',
  'from-info to-brand-300',
  'from-brand-300 to-action',
  'from-success to-brand-400',
]

function getInitials(name) {
  if (!name) return '?'
  const parts = name.trim().split(/\s+/)
  if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase()
  return parts[0].substring(0, 2).toUpperCase()
}

function hashIndex(str) {
  let hash = 0
  for (let i = 0; i < str.length; i++) hash = str.charCodeAt(i) + ((hash << 5) - hash)
  return Math.abs(hash) % gradients.length
}

export default function Avatar({ name, size = 32, src }) {
  if (src) {
    return (
      <img
        src={src}
        alt={name}
        className="rounded-full object-cover flex-shrink-0"
        style={{ width: size, height: size }}
      />
    )
  }

  const initials = getInitials(name)
  const gradient = gradients[hashIndex(name || '')]
  const fontSize = size <= 28 ? 10 : size <= 36 ? 12 : 14

  return (
    <div
      className={`bg-gradient-to-br ${gradient} rounded-full flex items-center justify-center text-white font-bold flex-shrink-0`}
      style={{ width: size, height: size, fontSize }}
    >
      {initials}
    </div>
  )
}

import { formatDate } from '@/lib/role-utils'

export { formatDate }

export function getInitials (name) {
  if (!name) return '?'
  return name
    .split(' ')
    .map((w) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()
}

function titleCase (str) {
  if (!str) return str
  return str.replace(/\b\w/g, (c) => c.toUpperCase())
}

export function getRoleName (user) {
  let name = null
  if (user.roles && Array.isArray(user.roles) && user.roles.length > 0) {
    const first = user.roles[0]
    name = first.name || first.attributes?.name || (typeof first === 'string' ? first : null)
  }
  if (!name && user.role) name = user.role
  return name ? titleCase(name) : null
}

export function getUserStatus (user) {
  if (user.deleted_at) return 'locked'
  if (user.status) return user.status
  if (user.email_verified_at) return 'active'
  return 'inactive'
}

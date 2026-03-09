export function parsePermissionGroups (rawData) {
  if (!rawData || !Array.isArray(rawData)) return []
  return rawData.map((group) => {
    const attrs = group.attributes || {}
    const perms = group.relationships?.permissions?.data || []
    return {
      id: group.id,
      name: attrs.name || group.name || '',
      permissions: perms.map((p) => ({
        id: p.id,
        name: p.attributes?.name || p.name || '',
        label: p.attributes?.label || p.attributes?.name || p.name || '',
        description: p.attributes?.description || ''
      }))
    }
  })
}

export function parseRolePermissions (rawIncluded) {
  if (!rawIncluded || !Array.isArray(rawIncluded)) return new Set()
  const names = new Set()
  rawIncluded.forEach((item) => {
    if (item.type === 'permissions') {
      const name = item.attributes?.name || ''
      if (name) names.add(name)
    }
  })
  return names
}

export function formatDate (dateStr) {
  if (!dateStr) return '—'
  try {
    const d = new Date(dateStr)
    if (isNaN(d.getTime())) return dateStr
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
  } catch {
    return dateStr
  }
}

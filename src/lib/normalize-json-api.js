function buildIncludedMap (included) {
  const map = {}
  if (!Array.isArray(included)) return map
  for (const item of included) {
    const key = `${item.type}:${item.id}`
    map[key] = { id: item.id, ...item.attributes }
  }
  return map
}

function resolveRelationships (resource, includedMap) {
  if (!resource.relationships) return {}
  const resolved = {}
  for (const [key, rel] of Object.entries(resource.relationships)) {
    if (!rel || !rel.data) continue
    if (Array.isArray(rel.data)) {
      resolved[key] = rel.data
        .map((ref) => includedMap[`${ref.type}:${ref.id}`])
        .filter(Boolean)
    } else {
      resolved[key] = includedMap[`${rel.data.type}:${rel.data.id}`] || null
    }
  }
  return resolved
}

function normalizeResource (resource, includedMap) {
  if (
    resource &&
    typeof resource === 'object' &&
    'type' in resource &&
    'attributes' in resource
  ) {
    const base = { id: resource.id, ...resource.attributes }
    if (resource.meta) base.meta = resource.meta
    if (includedMap && resource.relationships) {
      Object.assign(base, resolveRelationships(resource, includedMap))
    }
    return base
  }
  return resource
}

export default function normalizeJsonApi (data, included) {
  const includedMap = buildIncludedMap(included)
  if (Array.isArray(data)) {
    return data.map((item) => normalizeResource(item, includedMap))
  }
  return normalizeResource(data, includedMap)
}

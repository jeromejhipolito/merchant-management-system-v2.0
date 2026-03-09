'use client'

const DEFAULT_PERMISSIONS = [
  { group: 'Merchants', actions: ['view', 'create', 'edit', 'delete', 'approve'] },
  { group: 'Ads', actions: ['view', 'create', 'edit', 'delete'] },
  { group: 'Campaigns', actions: ['view', 'create', 'edit', 'publish'] },
  { group: 'Coupons', actions: ['view', 'create', 'edit', 'delete'] },
  { group: 'Users', actions: ['view', 'create', 'edit', 'delete', 'assign-roles'] },
  { group: 'Reports', actions: ['view', 'export'] },
  { group: 'Settings', actions: ['view', 'edit'] },
]

function PermissionCell ({ checked, onChange, disabled }) {
  return (
    <div className='flex items-center justify-center'>
      <button
        type='button'
        onClick={() => !disabled && onChange?.(!checked)}
        disabled={disabled}
        className={`w-5 h-5 rounded border-2 flex items-center justify-center transition-colors cursor-pointer ${
          checked ? 'bg-brand-600 border-brand-600' : 'border-neutral-300 bg-white hover:border-brand-400'
        } ${disabled ? 'opacity-40 cursor-not-allowed' : ''}`}
      >
        {checked && (
          <svg width='10' height='10' viewBox='0 0 24 24' fill='none' stroke='white' strokeWidth='3'>
            <polyline points='20 6 9 17 4 12' />
          </svg>
        )}
      </button>
    </div>
  )
}

export default function PermissionsMatrix ({
  permissions = DEFAULT_PERMISSIONS,
  value = {},
  onChange,
  disabled = false,
  readOnly = false
}) {
  const allActions = [...new Set(permissions.flatMap(p => p.actions))]

  function isChecked (group, action) {
    return value[group]?.includes(action) || false
  }

  function toggle (group, action) {
    if (disabled || readOnly) return
    const current = value[group] || []
    const updated = current.includes(action)
      ? current.filter(a => a !== action)
      : [...current, action]
    onChange?.({ ...value, [group]: updated })
  }

  function toggleAll (action) {
    if (disabled || readOnly) return
    const allHaveAction = permissions.every(p =>
      !p.actions.includes(action) || (value[p.group] || []).includes(action)
    )
    const updated = { ...value }
    permissions.forEach(p => {
      if (p.actions.includes(action)) {
        const current = updated[p.group] || []
        updated[p.group] = allHaveAction
          ? current.filter(a => a !== action)
          : [...current.filter(a => a !== action), action]
      }
    })
    onChange?.(updated)
  }

  function toggleGroup (group) {
    if (disabled || readOnly) return
    const perm = permissions.find(p => p.group === group)
    if (!perm) return
    const current = value[group] || []
    const hasAll = perm.actions.every(a => current.includes(a))
    onChange?.({
      ...value,
      [group]: hasAll ? [] : [...perm.actions]
    })
  }

  return (
    <div className='overflow-x-auto'>
      <table className='w-full border-collapse'>
        <thead>
          <tr className='border-b-2 border-neutral-200'>
            <th className='text-left py-2.5 px-3 text-[11px] font-semibold text-neutral-500 uppercase tracking-wide w-32'>
              Permission
            </th>
            {allActions.map(action => (
              <th key={action} className='py-2.5 px-3 text-center'>
                <div className='flex flex-col items-center gap-1'>
                  <span className='text-[11px] font-semibold text-neutral-500 uppercase tracking-wide capitalize'>{action}</span>
                  {!readOnly && !disabled && (
                    <button
                      onClick={() => toggleAll(action)}
                      className='text-[9px] font-semibold text-brand-600 hover:text-brand-700 bg-transparent border-none cursor-pointer'
                    >
                      All
                    </button>
                  )}
                </div>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {permissions.map((perm) => (
            <tr key={perm.group} className='border-b border-neutral-100 hover:bg-neutral-50 transition-colors'>
              <td className='py-2.5 px-3'>
                <div className='flex items-center gap-2'>
                  {!readOnly && !disabled && (
                    <button
                      onClick={() => toggleGroup(perm.group)}
                      className={`w-4 h-4 rounded border flex items-center justify-center transition-colors border-none cursor-pointer ${
                        perm.actions.every(a => isChecked(perm.group, a))
                          ? 'bg-brand-600'
                          : perm.actions.some(a => isChecked(perm.group, a))
                            ? 'bg-brand-300'
                            : 'bg-neutral-200 hover:bg-neutral-300'
                      }`}
                    >
                      <svg width='8' height='8' viewBox='0 0 24 24' fill='none' stroke='white' strokeWidth='3'>
                        <polyline points='20 6 9 17 4 12' />
                      </svg>
                    </button>
                  )}
                  <span className='text-[13px] font-semibold text-neutral-800'>{perm.group}</span>
                </div>
              </td>
              {allActions.map(action => (
                <td key={action} className='py-2.5 px-3'>
                  {perm.actions.includes(action) ? (
                    <PermissionCell
                      checked={isChecked(perm.group, action)}
                      onChange={(v) => toggle(perm.group, action)}
                      disabled={disabled || readOnly}
                    />
                  ) : (
                    <div className='flex items-center justify-center'>
                      <div className='w-5 h-5 rounded border border-dashed border-neutral-200' />
                    </div>
                  )}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

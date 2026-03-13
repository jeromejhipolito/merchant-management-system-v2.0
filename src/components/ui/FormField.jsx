import { useId } from 'react'
import { cloneElement, isValidElement, Children } from 'react'

const formControlTypes = ['input', 'select', 'textarea']

function isFormControl (element) {
  if (!isValidElement(element)) return false
  const type = element.type
  if (typeof type === 'string') return formControlTypes.includes(type)
  return type?.displayName?.includes?.('Input') || type?.displayName?.includes?.('Select') || type?.displayName?.includes?.('Textarea') || typeof type === 'object'
}

export default function FormField ({ label, required, helper, error, children, id: propId }) {
  const autoId = useId()
  const fieldId = propId || autoId

  let enhanced = children
  try {
    const childArray = Children.toArray(children)
    if (childArray.length === 1 && isValidElement(childArray[0]) && isFormControl(childArray[0])) {
      enhanced = cloneElement(childArray[0], {
        id: childArray[0].props.id || fieldId,
        'aria-invalid': error ? true : undefined,
        'aria-describedby': error ? `${fieldId}-error` : helper ? `${fieldId}-helper` : undefined
      })
    }
  } catch {
    enhanced = children
  }

  return (
    <div className="flex flex-col">
      {label && (
        <label htmlFor={fieldId} className="text-[13px] font-semibold text-neutral-700 mb-1.5 flex items-center gap-1">
          {label}
          {required && <span className="text-error ml-px">*</span>}
        </label>
      )}
      {enhanced}
      {error && (
        <span id={`${fieldId}-error`} className="text-[11px] text-error mt-1" role="alert">{error}</span>
      )}
      {!error && helper && (
        <span id={`${fieldId}-helper`} className="text-[11px] text-neutral-400 mt-1">{helper}</span>
      )}
    </div>
  )
}

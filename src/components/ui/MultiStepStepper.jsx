'use client'

function StepIcon ({ step, index, currentStep, completedSteps }) {
  const isCompleted = completedSteps?.includes(index) || index < currentStep
  const isActive = index === currentStep

  if (isCompleted) {
    return (
      <div className='w-8 h-8 rounded-full bg-brand-600 flex items-center justify-center flex-shrink-0'>
        <svg width='14' height='14' viewBox='0 0 24 24' fill='none' stroke='white' strokeWidth='2.5' strokeLinecap='round' strokeLinejoin='round'>
          <polyline points='20 6 9 17 4 12' />
        </svg>
      </div>
    )
  }

  if (isActive) {
    return (
      <div className='w-8 h-8 rounded-full bg-brand-600 flex items-center justify-center flex-shrink-0 ring-4 ring-brand-100'>
        <span className='text-[12px] font-bold text-white'>{index + 1}</span>
      </div>
    )
  }

  return (
    <div className='w-8 h-8 rounded-full bg-neutral-200 flex items-center justify-center flex-shrink-0'>
      <span className='text-[12px] font-semibold text-neutral-500'>{index + 1}</span>
    </div>
  )
}

function StepConnector ({ isCompleted }) {
  return (
    <div className='flex-1 h-[2px] mx-2'>
      <div className={`h-full rounded-full transition-colors duration-300 ${isCompleted ? 'bg-brand-600' : 'bg-neutral-200'}`} />
    </div>
  )
}

export default function MultiStepStepper ({ steps = [], currentStep = 0, onStepClick, completedSteps }) {
  return (
    <div className='w-full mb-6'>
      <div className='flex items-center'>
        {steps.map((step, index) => (
          <div key={step.key || index} className={`flex items-center ${index < steps.length - 1 ? 'flex-1' : ''}`}>
            <button
              type='button'
              onClick={() => onStepClick && onStepClick(index)}
              className='flex flex-col items-center gap-1.5 cursor-pointer bg-transparent border-none p-0 group'
              disabled={!onStepClick}
            >
              <StepIcon step={step} index={index} currentStep={currentStep} completedSteps={completedSteps} />
              <span className={`text-[11px] font-semibold whitespace-nowrap transition-colors ${
                index === currentStep
                  ? 'text-brand-600'
                  : index < currentStep || completedSteps?.includes(index)
                    ? 'text-neutral-700'
                    : 'text-neutral-400'
              }`}>
                {step.label}
              </span>
            </button>
            {index < steps.length - 1 && (
              <StepConnector isCompleted={index < currentStep || completedSteps?.includes(index)} />
            )}
          </div>
        ))}
      </div>
    </div>
  )
}

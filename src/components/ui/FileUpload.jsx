import { useRef, useState } from 'react'

export default function FileUpload ({ text, subtitle, onChange, accept = 'image/png,image/jpeg,image/webp', preview }) {
  const inputRef = useRef(null)
  const [dragOver, setDragOver] = useState(false)

  function handleFile (file) {
    if (!file) return
    const url = URL.createObjectURL(file)
    onChange?.({ file, previewUrl: url })
  }

  function handleDrop (e) {
    e.preventDefault()
    setDragOver(false)
    const file = e.dataTransfer?.files?.[0]
    handleFile(file)
  }

  return (
    <div>
      <div
        onClick={() => inputRef.current?.click()}
        onDragOver={(e) => { e.preventDefault(); setDragOver(true) }}
        onDragLeave={() => setDragOver(false)}
        onDrop={handleDrop}
        className={`border-2 border-dashed rounded-lg min-h-[120px] flex flex-col items-center justify-center gap-2 cursor-pointer transition-all duration-200 p-5 group ${
          dragOver ? 'border-action bg-action-light' : 'border-neutral-300 hover:border-action hover:bg-action-light'
        }`}
      >
        {preview
          ? (
            <div className='relative w-full'>
              <img src={preview} alt='Preview' className='w-full h-auto rounded-md max-h-[160px] object-cover' />
              <div className='absolute inset-0 bg-black/40 opacity-0 hover:opacity-100 transition-opacity rounded-md flex items-center justify-center'>
                <span className='text-white text-[12px] font-semibold'>Click to replace</span>
              </div>
            </div>
            )
          : (
            <>
              <div className='text-neutral-400 group-hover:text-action'>
                <svg width='28' height='28' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='1.5'>
                  <polyline points='16 16 12 12 8 16' />
                  <line x1='12' y1='12' x2='12' y2='21' />
                  <path d='M20.39 18.39A5 5 0 0 0 18 9h-1.26A8 8 0 1 0 3 16.3' />
                </svg>
              </div>
              <div className='text-[13px] text-neutral-500 text-center'>
                {text || <>Drop image here or <span className='text-action font-semibold'>browse files</span></>}
              </div>
              {subtitle && <div className='text-[11px] text-neutral-400 text-center whitespace-pre-line'>{subtitle}</div>}
            </>
            )}
      </div>
      <input
        ref={inputRef}
        type='file'
        accept={accept}
        className='hidden'
        onChange={(e) => handleFile(e.target.files?.[0])}
      />
    </div>
  )
}

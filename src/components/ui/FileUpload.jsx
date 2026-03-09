export default function FileUpload({ text, subtitle }) {
  return (
    <div className="border-2 border-dashed border-neutral-300 rounded-lg min-h-[120px] flex flex-col items-center justify-center gap-2 cursor-pointer transition-all duration-200 p-5 hover:border-action hover:bg-action-light group">
      <div className="text-neutral-400 group-hover:text-action">
        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
          <polyline points="16 16 12 12 8 16" />
          <line x1="12" y1="12" x2="12" y2="21" />
          <path d="M20.39 18.39A5 5 0 0 0 18 9h-1.26A8 8 0 1 0 3 16.3" />
        </svg>
      </div>
      <div className="text-[13px] text-neutral-500 text-center">
        {text || <>Drop image here or <span className="text-action font-semibold">browse files</span></>}
      </div>
      {subtitle && <div className="text-[11px] text-neutral-400 text-center">{subtitle}</div>}
    </div>
  )
}

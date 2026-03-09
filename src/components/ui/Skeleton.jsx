export default function Skeleton ({ width, height, rounded = 'rounded', className = '' }) {
  const style = {}
  if (width) style.width = typeof width === 'number' ? `${width}px` : width
  if (height) style.height = typeof height === 'number' ? `${height}px` : height

  return (
    <div
      className={`animate-pulse bg-neutral-200 ${rounded} ${className}`}
      style={style}
    />
  )
}

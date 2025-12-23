export default function ProgressBar({ value, className = '' }) {
  const percentage = Math.min(Math.max(value, 0), 100)

  return (
    <div className={`h-2 w-full overflow-hidden rounded-full bg-zinc-800 ${className}`}>
      <div
        className="h-full bg-zinc-600 transition-all duration-300"
        style={{ width: `${percentage}%` }}
      />
    </div>
  )
}


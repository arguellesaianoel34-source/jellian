import { useEffect, useState } from 'react'
import { Calendar, Clock } from 'lucide-react'

/** Live updating clock & date pill shared across the landing page and admin dashboard. */
export function LiveClock({ className = '' }: { className?: string }) {
  const [now, setNow] = useState(() => new Date())

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 1000)
    return () => window.clearInterval(timer)
  }, [])

  const dateStr = now.toLocaleDateString(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
  const timeStr = now.toLocaleTimeString(undefined, {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  })

  return (
    <div
      className={`inline-flex items-center gap-2.5 rounded-full border border-line bg-surface/80 px-3 py-1.5 text-xs text-ink-dim backdrop-blur-sm ${className}`}
    >
      <span className="inline-flex items-center gap-1.5">
        <Calendar size={12} className="text-brand" />
        <span>{dateStr}</span>
      </span>
      <span className="h-3 w-px bg-line" aria-hidden />
      <span className="inline-flex items-center gap-1.5 font-mono font-semibold text-ink">
        <Clock size={12} className="text-brand" />
        <span>{timeStr}</span>
      </span>
    </div>
  )
}

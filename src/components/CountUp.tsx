import { useEffect, useRef, useState } from 'react'
import { animate, useInView } from 'framer-motion'

interface CountUpProps {
  /** Full display value, e.g. "5+", "10+", "100%". Digits animate, suffix stays. */
  value: string
  className?: string
  duration?: number
}

/** Animates the numeric portion of a stat from 0 up to its target when scrolled into view. */
export function CountUp({ value, className, duration = 1.4 }: CountUpProps) {
  const ref = useRef<HTMLSpanElement>(null)
  const inView = useInView(ref, { once: true, amount: 0.5 })
  const [display, setDisplay] = useState('0')

  // Split "100%" -> number 100, suffix "%"
  const match = value.match(/^(\d+)(.*)$/)
  const target = match ? parseInt(match[1], 10) : 0
  const suffix = match ? match[2] : value

  useEffect(() => {
    if (!inView) return
    const controls = animate(0, target, {
      duration,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (v) => setDisplay(Math.round(v).toString()),
    })
    return () => controls.stop()
  }, [inView, target, duration])

  return (
    <span ref={ref} className={className}>
      {match ? display : value}
      {match ? suffix : ''}
    </span>
  )
}

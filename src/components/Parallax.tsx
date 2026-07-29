import { useRef, type CSSProperties, type ReactNode } from 'react'
import {
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'framer-motion'

interface ParallaxProps {
  children: ReactNode
  /** Total vertical travel in px across the element's scroll pass. Negative moves up (slower). */
  offset?: number
  className?: string
  style?: CSSProperties
  /** Softens the motion with a spring so it never feels jumpy. */
  smooth?: boolean
}

/**
 * Subtle scroll-linked parallax. As the element travels through the viewport,
 * its content drifts vertically by `offset` px. Disabled entirely when the user
 * prefers reduced motion.
 */
export function Parallax({
  children,
  offset = 60,
  className,
  style,
  smooth = true,
}: ParallaxProps) {
  const ref = useRef<HTMLDivElement>(null)
  const prefersReduced = useReducedMotion()

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  })

  const raw = useTransform(scrollYProgress, [0, 1], [offset, -offset])
  const smoothed = useSpring(raw, { stiffness: 80, damping: 20, mass: 0.4 })
  const y = smooth ? smoothed : raw

  return (
    <div ref={ref} className={className} style={style}>
      <motion.div style={prefersReduced ? undefined : { y }}>{children}</motion.div>
    </div>
  )
}

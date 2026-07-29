import { useRef } from 'react'
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion'

interface SectionBgProps {
  /** Background image URL. */
  image: string
  /** How strongly the cream wash covers the image (0–100). Higher = more subtle image. */
  wash?: number
}

/**
 * A parallax background layer meant to sit *inside* an existing <section>.
 * The section must be `relative`; drop this as the first child. It renders an
 * oversized, scroll-drifting image behind the content with a warm cream wash so
 * text stays fully legible. Respects prefers-reduced-motion.
 */
export function SectionBg({ image, wash = 88 }: SectionBgProps) {
  const ref = useRef<HTMLDivElement>(null)
  const prefersReduced = useReducedMotion()

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  })
  const y = useTransform(scrollYProgress, [0, 1], ['-10%', '10%'])

  const a = wash / 100

  return (
    <div ref={ref} aria-hidden className="absolute inset-0 -z-10 overflow-hidden">
      <motion.div
        className="absolute inset-x-0 -top-[10%] -bottom-[10%] bg-cover bg-center"
        style={{
          backgroundImage: `url(${image})`,
          ...(prefersReduced ? {} : { y }),
        }}
      />
      {/* Warm cream wash keeps the section readable while the image shows through */}
      <div
        className="absolute inset-0"
        style={{
          background: `linear-gradient(180deg, rgba(250,246,240,${a}) 0%, rgba(243,236,225,${Math.min(
            a + 0.04,
            1,
          )}) 100%)`,
        }}
      />
    </div>
  )
}

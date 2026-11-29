import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { ChevronDown, Download, Mail, MapPin, Phone } from 'lucide-react'
import { stats } from '../data/content'
import { useSiteProfile } from '../lib/useSiteContent'
import { CountUp } from './CountUp'
import { Parallax } from './Parallax'
import { openResumeModal } from './ResumeModal'

const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.1, delayChildren: 0.05 } },
}
const item = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0, transition: { duration: 0.7, ease: [0.22, 1, 0.36, 1] as const } },
}

export function Hero() {
  const liveProfile = useSiteProfile()
  const prefix = "Hi, I'm "
  const firstName = liveProfile.firstName
  const lastName = 'Dela Cruz'
  const totalChars = prefix.length + firstName.length + 1 + lastName.length
  const [typedCount, setTypedCount] = useState(0)

  useEffect(() => {
    let typeIntervalId: number | undefined

    const runTypewriter = () => {
      if (typeIntervalId) window.clearInterval(typeIntervalId)
      setTypedCount(0)
      typeIntervalId = window.setInterval(() => {
        setTypedCount((prev) => {
          if (prev >= totalChars) {
            if (typeIntervalId) window.clearInterval(typeIntervalId)
            return prev
          }
          return prev + 1
        })
      }, 48)
    }

    const startTimer = window.setTimeout(runTypewriter, 250)
    const repeatTimer = window.setInterval(runTypewriter, 10000)

    return () => {
      window.clearTimeout(startTimer)
      window.clearInterval(repeatTimer)
      if (typeIntervalId) window.clearInterval(typeIntervalId)
    }
  }, [totalChars])

  const typedPrefix = prefix.slice(0, Math.min(typedCount, prefix.length))
  const afterPrefix = Math.max(0, typedCount - prefix.length)
  const typedFirst = firstName.slice(0, Math.min(afterPrefix, firstName.length))
  const afterFirst = Math.max(0, afterPrefix - firstName.length)
  const showBreak = afterFirst >= 1
  const typedLast = showBreak ? lastName.slice(0, afterFirst - 1) : ''

  return (
    <section
      id="home"
      className="container-full relative flex min-h-screen items-center overflow-hidden pb-16 pt-24 sm:pb-20 sm:pt-32"
    >
      {/* Background image with subtle blur and directional cream wash for crisp text readability */}
      <div aria-hidden className="absolute inset-0 -z-20">
        <img
          src={`${import.meta.env.BASE_URL}hero-background.jpg`}
          alt=""
          className="h-full w-full scale-[1.02] object-cover object-top blur-[2px]"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(90deg, rgba(250,246,240,0.92) 0%, rgba(250,246,240,0.82) 50%, rgba(250,246,240,0.68) 100%), linear-gradient(180deg, rgba(250,246,240,0.65) 0%, rgba(250,246,240,0.2) 50%, rgba(243,236,225,0.92) 100%)',
          }}
        />
      </div>
      {/* Faint drifting accent washes for depth */}
      <div aria-hidden className="absolute inset-0 -z-10 overflow-hidden">
        <Parallax offset={90} className="absolute -right-32 -top-24 h-[34rem] w-[34rem]">
          <div className="h-full w-full rounded-full bg-brand/[0.07] blur-3xl" />
        </Parallax>
        <Parallax offset={-70} className="absolute -bottom-40 -left-24 h-[28rem] w-[28rem]">
          <div className="h-full w-full rounded-full bg-accent/[0.08] blur-3xl" />
        </Parallax>
      </div>

      <motion.div
        variants={container}
        initial="hidden"
        animate="show"
        className="inner-wide grid items-center gap-14 lg:grid-cols-[1.35fr_0.85fr] lg:gap-24"
      >
        {/* Left copy — editorial column */}
        <div className="max-w-2xl">
          <motion.div
            variants={item}
            className="mb-5 inline-flex items-center gap-2 rounded-full border border-line bg-surface/90 px-3.5 py-1.5 text-xs font-medium text-ink-dim shadow-2xs backdrop-blur-sm"
          >
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
            </span>
            Available for Remote Work · Full-Time / Part-Time
          </motion.div>
          <motion.p
            variants={item}
            className="rule-accent mb-6 text-sm font-medium uppercase tracking-[0.18em] text-brand"
          >
            {liveProfile.role}
          </motion.p>
          <motion.h1
            variants={item}
            aria-label={`Hi, I'm ${liveProfile.firstName} Dela Cruz`}
            className="mb-6 min-h-[2.2em] font-display text-4xl font-normal leading-[1.08] tracking-tight text-ink sm:mb-8 sm:text-6xl lg:text-[4.75rem]"
          >
            {typedPrefix}
            <span className="italic text-brand">{typedFirst}</span>
            {showBreak && <br />}
            {typedLast}
            <motion.span
              aria-hidden
              animate={{ opacity: [1, 0] }}
              transition={{ duration: 0.7, repeat: Infinity, repeatType: 'reverse' }}
              className="ml-0.5 inline-block font-light text-brand"
            >
              |
            </motion.span>
          </motion.h1>
          <motion.p variants={item} className="mb-10 max-w-xl text-base font-medium leading-relaxed text-ink sm:text-lg">
            I help founders, executives, and growing teams reclaim their time — handling{' '}
            <strong className="font-bold text-brand">admin operations, CRM workflows, lead generation, and customer support</strong>{' '}
            with 5+ years of proven reliability.
          </motion.p>
          <motion.div variants={item} className="mb-10 flex flex-col gap-3 sm:mb-14 sm:flex-row sm:flex-wrap sm:items-center sm:gap-4">
            <a
              href="#contact"
              className="rounded-full bg-brand px-7 py-3.5 text-center font-semibold text-white transition-colors hover:bg-brand-2"
            >
              Let's Work Together
            </a>
            <button
              type="button"
              onClick={openResumeModal}
              className="group flex cursor-pointer items-center justify-center gap-2 rounded-full border border-line px-7 py-3.5 font-semibold text-ink transition-colors hover:border-brand hover:text-brand"
            >
              <Download size={18} className="transition-transform group-hover:translate-y-0.5" /> View &amp; Download Resume
            </button>
            <a
              href="#experience"
              className="link-underline px-3 py-2.5 text-center font-semibold text-ink-dim transition-colors hover:text-ink sm:py-3.5"
            >
              View Experience
            </a>
          </motion.div>
          <motion.div variants={item} className="flex flex-wrap gap-6 border-t border-line pt-6 sm:gap-16 sm:pt-8">
            {stats.map((s) => (
              <div key={s.label} className="flex flex-col">
                <CountUp value={s.value} className="font-display text-4xl font-semibold text-ink" />
                <span className="mt-1 text-sm text-ink-dim">{s.label}</span>
              </div>
            ))}
          </motion.div>
        </div>

        {/* Right profile card — calm, with gentle scroll depth */}
        <Parallax offset={-36} className="w-full">
        <motion.div
          variants={item}
          whileHover={{ y: -3 }}
          className="mx-auto w-full max-w-md rounded-2xl border border-line bg-surface/95 p-6 shadow-md backdrop-blur-md transition-shadow hover:shadow-lg sm:p-9"
        >
          <div className="mx-auto mb-6 h-24 w-24 overflow-hidden rounded-full border-2 border-brand/25 bg-surface shadow-sm">
            <img
              src={`${import.meta.env.BASE_URL}profile-avatar.jpg`}
              alt={liveProfile.name}
              className="h-full w-full origin-top scale-125 object-cover object-top"
            />
          </div>
          <h3 className="text-center font-display text-2xl text-ink">{liveProfile.name}</h3>
          <p className="mb-7 text-center font-medium text-brand">{liveProfile.role}</p>
          <ul className="mb-7 space-y-3.5 text-left text-sm text-ink-dim">
            <li className="flex items-center gap-3">
              <MapPin size={18} className="shrink-0 text-brand" />
              <span className="min-w-0 break-words">{liveProfile.location}</span>
            </li>
            <li className="flex items-center gap-3">
              <Mail size={18} className="shrink-0 text-brand" />
              <span className="min-w-0 break-all">{liveProfile.email}</span>
            </li>
            <li className="flex items-center gap-3">
              <Phone size={18} className="shrink-0 text-brand" />
              <span className="min-w-0 break-words">{liveProfile.phone}</span>
            </li>
          </ul>
          <a
            href="#contact"
            className="block w-full rounded-full border border-brand py-3.5 text-center font-semibold text-brand transition-colors hover:bg-brand hover:text-white"
          >
            Get in Touch
          </a>
        </motion.div>
        </Parallax>
      </motion.div>

      {/* Scroll cue */}
      <motion.a
        href="#about"
        aria-label="Scroll to about"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1 }}
        className="absolute bottom-8 left-1/2 -translate-x-1/2 text-ink-dim transition-colors hover:text-brand"
      >
        <ChevronDown className="animate-bounce-soft" />
      </motion.a>
    </section>
  )
}

import { motion } from 'framer-motion'
import { ChevronDown, Download, Mail, MapPin, Phone } from 'lucide-react'
import { profile, stats } from '../data/content'
import { useSiteProfile } from '../lib/useSiteContent'
import { CountUp } from './CountUp'
import { Parallax } from './Parallax'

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

  return (
    <section
      id="home"
      className="container-full relative flex min-h-screen items-center overflow-hidden pb-20 pt-32"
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
          <motion.p
            variants={item}
            className="rule-accent mb-6 text-sm font-medium uppercase tracking-[0.18em] text-brand"
          >
            {liveProfile.role}
          </motion.p>
          <motion.h1
            variants={item}
            className="mb-8 font-display text-5xl font-normal leading-[1.06] tracking-tight text-ink sm:text-6xl lg:text-[4.75rem]"
          >
            Hi, I'm <span className="italic text-brand">{liveProfile.firstName}</span>
            <br />
            Dela Cruz
          </motion.h1>
          <motion.p variants={item} className="mb-10 max-w-xl text-lg font-medium leading-relaxed text-ink">
            Detail-oriented Virtual Assistant with <strong className="font-bold text-brand">5+ years</strong>{' '}
            helping businesses stay organized — from administrative support and customer service to
            lead generation, CRM management, and social media.
          </motion.p>
          <motion.div variants={item} className="mb-14 flex flex-wrap items-center gap-4">
            <a
              href="#contact"
              className="rounded-full bg-brand px-7 py-3.5 font-semibold text-white transition-colors hover:bg-brand-2"
            >
              Let's Work Together
            </a>
            <a
              href={profile.resumeUrl}
              download={profile.resumeFilename}
              className="group flex items-center gap-2 rounded-full border border-line px-7 py-3.5 font-semibold text-ink transition-colors hover:border-brand hover:text-brand"
            >
              <Download size={18} className="transition-transform group-hover:translate-y-0.5" /> Download Resume
            </a>
            <a
              href="#experience"
              className="link-underline px-3 py-3.5 font-semibold text-ink-dim transition-colors hover:text-ink"
            >
              View Experience
            </a>
          </motion.div>
          <motion.div variants={item} className="flex flex-wrap gap-10 border-t border-line pt-8 sm:gap-16">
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
          className="mx-auto w-full max-w-md rounded-2xl border border-line bg-surface/95 p-9 shadow-md backdrop-blur-md"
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
              <MapPin size={18} className="shrink-0 text-brand" /> {liveProfile.location}
            </li>
            <li className="flex items-center gap-3">
              <Mail size={18} className="shrink-0 text-brand" /> {liveProfile.email}
            </li>
            <li className="flex items-center gap-3">
              <Phone size={18} className="shrink-0 text-brand" /> {liveProfile.phone}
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

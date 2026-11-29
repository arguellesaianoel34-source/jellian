import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight, Briefcase, Calendar, X } from 'lucide-react'
import { experience, type ExperienceItem } from '../data/content'
import { Parallax } from './Parallax'
import { Reveal } from './Reveal'
import { SectionBg } from './SectionBg'
import { SectionHeading } from './SectionHeading'

export function Experience() {
  const [selected, setSelected] = useState<{ job: ExperienceItem; index: number } | null>(null)

  useEffect(() => {
    if (!selected) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelected(null)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [selected])

  const inquireRole = (job: ExperienceItem) => {
    setSelected(null)
    window.dispatchEvent(
      new CustomEvent('portfolio:select-service', {
        detail: `${job.role} (${job.org})`,
      }),
    )
    document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' })
  }

  return (
    <section id="experience" className="relative overflow-hidden py-24 lg:py-32">
      <SectionBg image="https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?q=80&w=1600&auto=format&fit=crop" />
      <div className="container-full inner-wide relative">
        <SectionHeading eyebrow="My journey" title="Work Experience" />

        <div className="grid gap-6 lg:grid-cols-2 lg:gap-8">
          {experience.map((job, i) => (
            <Reveal key={job.role + job.period} delay={i * 0.06}>
              <motion.button
                type="button"
                whileHover={{ y: -4 }}
                whileTap={{ scale: 0.985 }}
                onClick={() => setSelected({ job, index: i })}
                className="group relative flex h-full w-full cursor-pointer flex-col justify-between overflow-hidden rounded-2xl border border-line bg-surface p-6 text-left transition-colors duration-300 hover:border-brand hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40 sm:p-8"
              >
                {/* Oversized index watermark — drifts on scroll */}
                <Parallax
                  offset={28}
                  className="pointer-events-none absolute -right-3 -top-5"
                >
                  <span className="font-display text-8xl font-bold text-ink/[0.04] transition-colors group-hover:text-brand/10">
                    {String(i + 1).padStart(2, '0')}
                  </span>
                </Parallax>

                <div>
                  <span className="mb-3 inline-block rounded-full bg-brand/10 px-3 py-1 text-xs font-semibold text-brand">
                    {job.period}
                  </span>
                  <h3 className="font-display text-2xl text-ink">{job.role}</h3>
                  <p className="mb-5 font-medium text-brand">{job.org}</p>
                  <ul className="space-y-2.5">
                    {job.bullets.map((b) => (
                      <li key={b} className="relative pl-5 text-sm text-ink-dim">
                        <span className="absolute left-0 text-brand">▹</span>
                        {b}
                      </li>
                    ))}
                  </ul>
                </div>

                <span className="mt-6 inline-flex items-center gap-1.5 text-xs font-semibold text-brand opacity-85 transition-all group-hover:gap-2 group-hover:opacity-100">
                  View full details <ArrowRight size={14} />
                </span>
              </motion.button>
            </Reveal>
          ))}
        </div>
      </div>

      {/* Work Experience details modal */}
      <AnimatePresence>
        {selected && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelected(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-ink/40 p-4 backdrop-blur-xs"
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-labelledby="exp-modal-title"
              initial={{ opacity: 0, y: 16, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.97 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="relative max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-3xl border border-line bg-surface p-5 shadow-2xl sm:p-9"
            >
              <button
                type="button"
                onClick={() => setSelected(null)}
                aria-label="Close details"
                className="absolute right-5 top-5 rounded-full border border-line p-2 text-ink-dim transition-colors hover:border-brand hover:text-ink"
              >
                <X size={16} />
              </button>

              <div className="mb-4 flex flex-wrap items-center gap-2 pr-10">
                <span className="rounded-full bg-brand/10 px-3 py-1 text-xs font-semibold text-brand">
                  Role {String(selected.index + 1).padStart(2, '0')}
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-line px-3 py-1 text-xs font-medium text-ink-dim">
                  <Calendar size={12} className="text-brand" />
                  {selected.job.period}
                </span>
              </div>

              <h3 id="exp-modal-title" className="font-display text-2xl text-ink sm:text-3xl">
                {selected.job.role}
              </h3>
              <p className="mt-1 mb-6 inline-flex items-center gap-2 font-medium text-brand">
                <Briefcase size={16} />
                {selected.job.org}
              </p>

              <div className="rounded-2xl border border-line bg-bg/60 p-5">
                <h4 className="mb-3 text-xs font-semibold uppercase tracking-wider text-ink-dim">
                  Key Responsibilities &amp; Highlights
                </h4>
                <ul className="space-y-3">
                  {selected.job.bullets.map((b) => (
                    <li key={b} className="relative pl-5 text-sm leading-relaxed text-ink">
                      <span className="absolute left-0 text-brand">▹</span>
                      {b}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-6 flex flex-wrap items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setSelected(null)}
                  className="rounded-full border border-line px-5 py-2.5 text-sm font-semibold text-ink-dim transition-colors hover:border-brand hover:text-ink"
                >
                  Close
                </button>
                <button
                  type="button"
                  onClick={() => inquireRole(selected.job)}
                  className="inline-flex items-center gap-2 rounded-full bg-brand px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-brand-2"
                >
                  Ask about this experience <ArrowRight size={15} />
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  )
}

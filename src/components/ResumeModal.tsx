import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Briefcase, Download, FileText, GraduationCap, Printer, X } from 'lucide-react'
import { education, experience, profile, skills, tools } from '../data/content'
import { useSiteProfile } from '../lib/useSiteContent'

export function openResumeModal() {
  window.dispatchEvent(new CustomEvent('portfolio:open-resume'))
}

export function ResumeModal() {
  const liveProfile = useSiteProfile()
  const [open, setOpen] = useState(false)
  const [view, setView] = useState<'overview' | 'sheet'>('overview')

  useEffect(() => {
    const onOpen = () => setOpen(true)
    window.addEventListener('portfolio:open-resume', onOpen)
    return () => window.removeEventListener('portfolio:open-resume', onOpen)
  }, [])

  useEffect(() => {
    if (!open) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [open])

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={() => setOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-ink/45 p-3 backdrop-blur-xs sm:p-4"
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="resume-modal-title"
            initial={{ opacity: 0, y: 16, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.97 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-3xl border border-line bg-surface shadow-2xl"
          >
            {/* Header */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-4 py-3.5 sm:px-8 sm:py-4">
              <div className="min-w-0">
                <h2 id="resume-modal-title" className="truncate font-display text-lg text-ink sm:text-2xl">
                  {liveProfile.name}
                </h2>
                <p className="truncate text-xs font-medium text-brand sm:text-sm">
                  {liveProfile.role} · {liveProfile.location}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <div className="flex rounded-full border border-line bg-bg p-0.5 text-xs font-semibold">
                  <button
                    type="button"
                    onClick={() => setView('overview')}
                    className={`rounded-full px-3 py-1 transition-colors ${
                      view === 'overview' ? 'bg-brand text-white' : 'text-ink-dim hover:text-ink'
                    }`}
                  >
                    Overview
                  </button>
                  <button
                    type="button"
                    onClick={() => setView('sheet')}
                    className={`rounded-full px-3 py-1 transition-colors ${
                      view === 'sheet' ? 'bg-brand text-white' : 'text-ink-dim hover:text-ink'
                    }`}
                  >
                    Resume Sheet
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label="Close resume preview"
                  className="rounded-full border border-line p-2 text-ink-dim transition-colors hover:border-brand hover:text-ink"
                >
                  <X size={16} />
                </button>
              </div>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto px-4 py-5 sm:px-8 sm:py-6">
              {view === 'sheet' ? (
                <div className="mx-auto max-w-2xl rounded-2xl border border-line bg-white p-6 text-ink shadow-xs sm:p-10">
                  <div className="border-b border-line pb-5 text-center">
                    <h3 className="font-display text-2xl font-normal tracking-tight sm:text-3xl">
                      {liveProfile.name}
                    </h3>
                    <p className="mt-1 text-xs font-semibold uppercase tracking-[0.22em] text-ink-dim">
                      {liveProfile.role}
                    </p>
                  </div>

                  <div className="mt-6 grid gap-6 md:grid-cols-[0.38fr_0.62fr]">
                    {/* Left column */}
                    <div className="space-y-5 border-b border-line pb-5 md:border-b-0 md:border-r md:pb-0 md:pr-5">
                      <div className="space-y-1.5 text-xs text-ink-dim">
                        <p className="break-words">{liveProfile.phone}</p>
                        <p className="break-all">{liveProfile.email}</p>
                        <p>{liveProfile.location}</p>
                      </div>

                      <div>
                        <h4 className="mb-1.5 text-[11px] font-bold uppercase tracking-wider text-ink">
                          Education
                        </h4>
                        <p className="text-xs font-semibold text-ink">
                          {education.school} ({education.period})
                        </p>
                        <p className="text-xs text-ink-dim">{education.degree}</p>
                      </div>

                      <div>
                        <h4 className="mb-1.5 text-[11px] font-bold uppercase tracking-wider text-ink">
                          Skills
                        </h4>
                        <ul className="space-y-1 text-xs text-ink-dim">
                          {skills.map((s) => (
                            <li key={s}>• {s}</li>
                          ))}
                        </ul>
                      </div>

                      <div>
                        <h4 className="mb-1.5 text-[11px] font-bold uppercase tracking-wider text-ink">
                          Tools
                        </h4>
                        <ul className="space-y-1 text-xs text-ink-dim">
                          {tools.map((t) => (
                            <li key={t}>• {t}</li>
                          ))}
                        </ul>
                      </div>
                    </div>

                    {/* Right column */}
                    <div className="space-y-5">
                      <div>
                        <h4 className="mb-1.5 text-[11px] font-bold uppercase tracking-wider text-ink">
                          Summary
                        </h4>
                        <p className="text-xs leading-relaxed text-ink-dim">
                          {liveProfile.summary}
                        </p>
                      </div>

                      <div>
                        <h4 className="mb-3 text-[11px] font-bold uppercase tracking-wider text-ink">
                          Work Experience
                        </h4>
                        <div className="space-y-4">
                          {experience.map((job) => (
                            <div key={job.role + job.period}>
                              <p className="text-xs font-semibold text-ink">
                                {job.org} | {job.role}
                              </p>
                              <p className="mb-1.5 text-[11px] text-brand">{job.period}</p>
                              <ul className="space-y-1 text-xs leading-relaxed text-ink-dim">
                                {job.bullets.map((b) => (
                                  <li key={b}>• {b}</li>
                                ))}
                              </ul>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="flex flex-col gap-6">
                  {/* Summary */}
                  <div className="rounded-2xl border border-line bg-bg/60 p-5">
                    <h3 className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-brand">
                      <FileText size={14} /> Professional Summary
                    </h3>
                    <p className="text-sm leading-relaxed text-ink-dim">{liveProfile.summary}</p>
                  </div>

                  {/* Work Experience */}
                  <div>
                    <h3 className="mb-3 flex items-center gap-2 font-display text-lg text-ink">
                      <Briefcase size={18} className="text-brand" /> Work Experience
                    </h3>
                    <div className="flex flex-col gap-3">
                      {experience.map((job) => (
                        <div
                          key={job.role + job.period}
                          className="rounded-2xl border border-line bg-bg/50 p-5"
                        >
                          <div className="mb-1 flex flex-wrap items-center justify-between gap-2">
                            <h4 className="font-display text-base font-semibold text-ink">
                              {job.role}
                            </h4>
                            <span className="rounded-full bg-brand/10 px-2.5 py-0.5 text-xs font-semibold text-brand">
                              {job.period}
                            </span>
                          </div>
                          <p className="mb-2.5 text-xs font-medium text-brand">{job.org}</p>
                          <ul className="space-y-1.5">
                            {job.bullets.map((b) => (
                              <li key={b} className="relative pl-4 text-xs leading-relaxed text-ink-dim">
                                <span className="absolute left-0 text-brand">▹</span>
                                {b}
                              </li>
                            ))}
                          </ul>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Education & Core Skills */}
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="rounded-2xl border border-line bg-bg/50 p-5">
                      <h3 className="mb-2 flex items-center gap-2 font-display text-base text-ink">
                        <GraduationCap size={17} className="text-brand" /> Education
                      </h3>
                      <p className="text-sm font-semibold text-ink">{education.degree}</p>
                      <p className="text-xs text-ink-dim">
                        {education.school} · {education.period}
                      </p>
                    </div>
                    <div className="rounded-2xl border border-line bg-bg/50 p-5">
                      <h3 className="mb-2 font-display text-base text-ink">Core Skills</h3>
                      <div className="flex flex-wrap gap-1.5">
                        {skills.slice(0, 8).map((skill) => (
                          <span
                            key={skill}
                            className="rounded-full border border-line bg-surface px-2.5 py-0.5 text-[11px] font-medium text-ink-dim"
                          >
                            {skill}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line bg-bg/40 px-4 py-3.5 sm:px-8 sm:py-4">
              <span className="truncate text-xs text-ink-dim">
                {liveProfile.email} · {liveProfile.phone}
              </span>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="rounded-full border border-line px-4 py-2 text-xs font-semibold text-ink-dim transition-colors hover:border-brand hover:text-ink"
                >
                  Close
                </button>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 rounded-full border border-line px-4 py-2 text-xs font-semibold text-ink transition-colors hover:border-brand hover:text-brand"
                >
                  <Printer size={13} /> Print
                </button>
                <a
                  href={profile.resumeUrl}
                  download={profile.resumeFilename}
                  className="inline-flex items-center gap-2 rounded-full bg-brand px-5 py-2 text-xs font-semibold text-white transition-colors hover:bg-brand-2"
                >
                  <Download size={14} /> Download PDF
                </a>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

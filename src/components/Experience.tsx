import { experience } from '../data/content'
import { Parallax } from './Parallax'
import { Reveal } from './Reveal'
import { SectionBg } from './SectionBg'
import { SectionHeading } from './SectionHeading'

export function Experience() {
  return (
    <section id="experience" className="relative overflow-hidden py-24 lg:py-32">
      <SectionBg image="https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?q=80&w=1600&auto=format&fit=crop" />
      <div className="container-full inner-wide relative">
        <SectionHeading eyebrow="My journey" title="Work Experience" />

        <div className="grid gap-6 lg:grid-cols-2 lg:gap-8">
          {experience.map((job, i) => (
            <Reveal key={job.role + job.period} delay={i * 0.06}>
              <div className="group relative h-full overflow-hidden rounded-2xl border border-line bg-surface p-8 transition-colors hover:border-brand">
                {/* Oversized index watermark — drifts on scroll */}
                <Parallax
                  offset={28}
                  className="pointer-events-none absolute -right-3 -top-5"
                >
                  <span className="font-display text-8xl font-bold text-ink/[0.04] transition-colors group-hover:text-brand/10">
                    {String(i + 1).padStart(2, '0')}
                  </span>
                </Parallax>
                <span className="mb-3 inline-block rounded-full bg-brand/10 px-3 py-1 text-xs font-semibold text-brand">
                  {job.period}
                </span>
                <h3 className="font-display text-2xl">{job.role}</h3>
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
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}

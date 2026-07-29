import { GraduationCap } from 'lucide-react'
import { education, highlights, profile } from '../data/content'
import { Icon } from './Icon'
import { Reveal } from './Reveal'
import { SectionBg } from './SectionBg'
import { SectionHeading } from './SectionHeading'

export function About() {
  return (
    <section id="about" className="relative overflow-hidden py-24 lg:py-32">
      <SectionBg image="https://images.unsplash.com/photo-1552664730-d307ca884978?q=80&w=1600&auto=format&fit=crop" />
      <div className="container-full inner-wide relative">
        <SectionHeading eyebrow="Get to know me" title="About Me" />

        <div className="grid items-start gap-12 lg:grid-cols-[0.85fr_1.15fr] lg:gap-16">
          {/* Standing woman image — left side */}
          <Reveal className="lg:sticky lg:top-28">
            <div className="relative mx-auto max-w-sm lg:max-w-none">
              <div
                aria-hidden
                className="absolute -inset-3 -z-10 rounded-[2rem] bg-brand/5"
              />
              <img
                src={`${import.meta.env.BASE_URL}standing-woman.png`}
                alt={`${profile.name}, ${profile.role}`}
                className="w-full rounded-3xl border border-line object-cover shadow-sm"
              />
            </div>
          </Reveal>

          {/* Text + highlights — right side */}
          <div>
            <Reveal>
              <p className="mb-4 text-lg text-ink-dim">{profile.summary}</p>
              <div className="mb-10 mt-8">
                <h4 className="mb-3 font-display text-xl">Education</h4>
                <div className="flex items-start gap-4 rounded-xl border border-line border-l-4 border-l-brand bg-surface p-5">
                  <GraduationCap className="mt-1 shrink-0 text-brand" />
                  <div>
                    <strong>{education.degree}</strong>
                    <p className="text-sm text-ink-dim">
                      {education.school} · {education.period}
                    </p>
                  </div>
                </div>
              </div>
            </Reveal>

            <div className="grid gap-4 sm:grid-cols-2">
              {highlights.map((h, i) => (
                <Reveal key={h.title} delay={i * 0.08}>
                  <div className="group h-full rounded-xl border border-line bg-surface p-6 transition-colors duration-300 hover:border-brand">
                    <Icon name={h.icon} className="mb-3 text-brand" size={30} />
                    <h4 className="mb-1.5 text-lg font-semibold">{h.title}</h4>
                    <p className="text-sm text-ink-dim">{h.description}</p>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ChevronLeft, ChevronRight, GraduationCap } from 'lucide-react'
import { education, highlights, profile } from '../data/content'
import { useSiteProfile } from '../lib/useSiteContent'
import { Icon } from './Icon'
import { Reveal } from './Reveal'
import { SectionBg } from './SectionBg'
import { SectionHeading } from './SectionHeading'

const photos = [
  {
    src: 'photo-desk.jpg',
    alt: `${profile.name}, ${profile.role} — seated at her Virtual Assistant workspace`,
  },
  {
    src: 'photo-office-laptop.jpg',
    alt: `${profile.name}, ${profile.role} — working on her laptop in the office`,
  },
  {
    src: 'photo-office-portrait.jpg',
    alt: `${profile.name}, ${profile.role} — office portrait`,
  },
  {
    src: 'photo-headset.jpg',
    alt: `${profile.name}, ${profile.role} — with headset and laptop`,
  },
]

export function About() {
  const liveProfile = useSiteProfile()
  const [active, setActive] = useState(0)
  const [paused, setPaused] = useState(false)

  useEffect(() => {
    if (paused) return
    const timer = window.setInterval(() => {
      setActive((prev) => (prev + 1) % photos.length)
    }, 5000)
    return () => window.clearInterval(timer)
  }, [paused, active])

  const step = (dir: number) =>
    setActive((prev) => (prev + dir + photos.length) % photos.length)

  return (
    <section id="about" className="relative overflow-hidden py-24 lg:py-32">
      <SectionBg image="https://images.unsplash.com/photo-1552664730-d307ca884978?q=80&w=1600&auto=format&fit=crop" />
      <div className="container-full inner-wide relative">
        <SectionHeading eyebrow="Get to know me" title="About Me" />

        <div className="grid items-start gap-12 lg:grid-cols-[0.85fr_1.15fr] lg:gap-16">
          {/* Interactive 4-photo portfolio showcase — left side */}
          <Reveal className="lg:sticky lg:top-28">
            <div
              className="relative mx-auto max-w-sm lg:max-w-none"
              onMouseEnter={() => setPaused(true)}
              onMouseLeave={() => setPaused(false)}
            >
              <div
                aria-hidden
                className="absolute -inset-3 -z-10 rounded-[2rem] bg-brand/5"
              />
              <div className="group relative aspect-[3/4] w-full overflow-hidden rounded-3xl border border-line bg-surface shadow-sm">
                <AnimatePresence mode="wait">
                  <motion.img
                    key={photos[active].src}
                    src={`${import.meta.env.BASE_URL}${photos[active].src}`}
                    alt={photos[active].alt}
                    initial={{ opacity: 0, scale: 1.02 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.35, ease: 'easeOut' }}
                    className="h-full w-full object-cover object-top"
                  />
                </AnimatePresence>

                <button
                  type="button"
                  onClick={() => step(-1)}
                  aria-label="Previous photo"
                  className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full border border-line bg-surface/85 p-2 text-ink opacity-0 shadow-sm backdrop-blur-sm transition-all hover:border-brand hover:text-brand group-hover:opacity-100 focus-visible:opacity-100"
                >
                  <ChevronLeft size={18} />
                </button>
                <button
                  type="button"
                  onClick={() => step(1)}
                  aria-label="Next photo"
                  className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full border border-line bg-surface/85 p-2 text-ink opacity-0 shadow-sm backdrop-blur-sm transition-all hover:border-brand hover:text-brand group-hover:opacity-100 focus-visible:opacity-100"
                >
                  <ChevronRight size={18} />
                </button>
              </div>

              <div className="mt-3 grid grid-cols-4 gap-2.5">
                {photos.map((photo, index) => {
                  const isSelected = index === active
                  return (
                    <button
                      key={photo.src}
                      type="button"
                      onClick={() => setActive(index)}
                      aria-label={`View photo ${index + 1}`}
                      aria-pressed={isSelected}
                      className={`aspect-[3/4] overflow-hidden rounded-xl border transition-all ${
                        isSelected
                          ? 'border-brand ring-2 ring-brand/30'
                          : 'border-line opacity-70 hover:border-brand/60 hover:opacity-100'
                      }`}
                    >
                      <img
                        src={`${import.meta.env.BASE_URL}${photo.src}`}
                        alt=""
                        className="h-full w-full object-cover object-top"
                      />
                    </button>
                  )
                })}
              </div>
            </div>
          </Reveal>

          {/* Text + highlights — right side */}
          <div>
            <Reveal>
              <p className="mb-4 text-lg text-ink-dim">{liveProfile.summary}</p>
              <div className="mb-10 mt-8">
                <h4 className="mb-3 font-display text-xl">Education</h4>
                <div className="flex items-start gap-4 rounded-xl border border-line border-l-4 border-l-brand bg-surface p-5 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-sm">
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
                  <div className="group h-full rounded-xl border border-line bg-surface p-6 transition-all duration-300 hover:-translate-y-1 hover:border-brand hover:shadow-sm">
                    <Icon name={h.icon} className="mb-3 text-brand transition-transform duration-300 group-hover:scale-110" size={30} />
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

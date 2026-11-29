import { ArrowRight } from 'lucide-react'
import { services } from '../data/content'
import { Icon } from './Icon'
import { Reveal } from './Reveal'
import { SectionBg } from './SectionBg'
import { SectionHeading } from './SectionHeading'

function inquireAboutService(serviceTitle: string) {
  window.dispatchEvent(
    new CustomEvent('portfolio:select-service', { detail: serviceTitle }),
  )
  document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' })
}

export function Services() {
  return (
    <section id="services" className="relative overflow-hidden py-24 lg:py-32">
      <SectionBg image="https://images.unsplash.com/photo-1497032628192-86f99bcd76bc?q=80&w=1600&auto=format&fit=crop" />
      <div className="container-full inner-wide relative">
        <SectionHeading eyebrow="How I can help" title="Services I Offer" />

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {services.map((s, i) => (
            <Reveal key={s.title} delay={i * 0.06}>
              <button
                type="button"
                onClick={() => inquireAboutService(s.title)}
                className="group flex h-full w-full cursor-pointer flex-col justify-between rounded-2xl border border-line bg-surface p-6 text-left transition-all duration-300 hover:-translate-y-0.5 hover:border-brand hover:shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40 sm:p-8"
              >
                <div>
                  <div className="mb-5 grid h-14 w-14 place-items-center rounded-xl bg-brand/10 text-brand transition-colors duration-300 group-hover:bg-brand group-hover:text-white">
                    <Icon name={s.icon} size={26} />
                  </div>
                  <h3 className="mb-2 font-display text-xl text-ink">{s.title}</h3>
                  <p className="text-sm text-ink-dim">{s.description}</p>
                </div>
                <span className="mt-6 inline-flex items-center gap-1.5 text-xs font-semibold text-brand opacity-85 transition-all group-hover:gap-2 group-hover:opacity-100">
                  Inquire about this <ArrowRight size={14} />
                </span>
              </button>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}

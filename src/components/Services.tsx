import { services } from '../data/content'
import { Icon } from './Icon'
import { Reveal } from './Reveal'
import { SectionBg } from './SectionBg'
import { SectionHeading } from './SectionHeading'

export function Services() {
  return (
    <section id="services" className="relative overflow-hidden py-24 lg:py-32">
      <SectionBg image="https://images.unsplash.com/photo-1497032628192-86f99bcd76bc?q=80&w=1600&auto=format&fit=crop" />
      <div className="container-full inner-wide relative">
        <SectionHeading eyebrow="How I can help" title="Services I Offer" />

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {services.map((s, i) => (
            <Reveal key={s.title} delay={i * 0.06}>
              <article className="group h-full rounded-2xl border border-line bg-surface p-8 transition-colors duration-300 hover:border-brand">
                <div className="mb-5 grid h-14 w-14 place-items-center rounded-xl bg-brand/10 text-brand transition-colors duration-300 group-hover:bg-brand group-hover:text-white">
                  <Icon name={s.icon} size={26} />
                </div>
                <h3 className="mb-2 font-display text-xl text-ink">{s.title}</h3>
                <p className="text-sm text-ink-dim">{s.description}</p>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}

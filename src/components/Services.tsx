import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight, CheckCircle2 } from 'lucide-react'
import type { Service } from '../data/content'
import { usePortfolioCMS } from '../lib/useSiteContent'
import { Icon } from './Icon'
import { SectionBg } from './SectionBg'
import { SectionHeading } from './SectionHeading'

type CategoryFilter = 'All' | Service['category']

const categories: CategoryFilter[] = [
  'All',
  'Operations & Admin',
  'Client & Sales',
  'Marketing & CRM',
]

function inquireAboutService(serviceTitle: string) {
  window.dispatchEvent(
    new CustomEvent('portfolio:select-service', { detail: serviceTitle }),
  )
  document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' })
}

export function Services() {
  const { services: cmsServices } = usePortfolioCMS()
  const [activeCategory, setActiveCategory] = useState<CategoryFilter>('All')

  const enabledServices = cmsServices.filter((s) => s.enabled !== false)
  const visibleServices =
    activeCategory === 'All'
      ? enabledServices
      : enabledServices.filter((s) => s.category === activeCategory)

  return (
    <section id="services" className="relative overflow-hidden py-24 lg:py-32">
      <SectionBg image="https://images.unsplash.com/photo-1497032628192-86f99bcd76bc?q=80&w=1600&auto=format&fit=crop" />
      <div className="container-full inner-wide relative">
        <div className="mb-10 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="[&>div]:mb-0">
            <SectionHeading eyebrow="How I can help" title="Services I Offer" />
          </div>

          {/* Category filter pills */}
          <div
            role="tablist"
            aria-label="Filter services by category"
            className="flex flex-wrap gap-2"
          >
            {categories.map((cat) => {
              const selected = activeCategory === cat
              return (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setActiveCategory(cat)}
                  className={`rounded-full border px-4 py-1.5 text-xs font-semibold transition-all ${
                    selected
                      ? 'border-brand bg-brand text-white shadow-xs'
                      : 'border-line bg-surface text-ink-dim hover:border-brand hover:text-ink'
                  }`}
                >
                  {cat}
                </button>
              )
            })}
          </div>
        </div>

        <motion.div layout className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          <AnimatePresence mode="popLayout">
            {visibleServices.map((s) => {
              const index = enabledServices.findIndex((item) => item.id === s.id) + 1
              return (
                <motion.button
                  key={s.id}
                  layout
                  type="button"
                  initial={{ opacity: 0, y: 14, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  whileHover={{ y: -5 }}
                  whileTap={{ scale: 0.985 }}
                  transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                  onClick={() => inquireAboutService(s.title)}
                  className="group flex h-full w-full cursor-pointer flex-col justify-between rounded-2xl border border-line bg-surface/95 p-6 text-left backdrop-blur-xs transition-colors duration-300 hover:border-brand hover:shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40 sm:p-8"
                >
                  <div>
                    <div className="mb-5 flex items-start justify-between gap-3">
                      <div className="grid h-14 w-14 place-items-center rounded-xl bg-brand/10 text-brand transition-all duration-300 group-hover:scale-105 group-hover:bg-brand group-hover:text-white">
                        <Icon name={s.icon} size={26} />
                      </div>
                      <span className="rounded-full border border-line bg-bg/70 px-2.5 py-0.5 text-[11px] font-semibold text-ink-dim">
                        0{index}
                      </span>
                    </div>

                    <h3 className="mb-2 font-display text-xl text-ink">{s.title}</h3>
                    <p className="mb-4 text-sm leading-relaxed text-ink-dim">{s.description}</p>

                    <ul className="space-y-1.5 border-t border-line/70 pt-4">
                      {s.deliverables.map((item) => (
                        <li
                          key={item}
                          className="flex items-start gap-2 text-xs text-ink-dim"
                        >
                          <CheckCircle2
                            size={14}
                            className="mt-0.5 shrink-0 text-brand"
                          />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-line/70 pt-4">
                    <div className="flex flex-wrap gap-1.5">
                      {s.tools.map((tool) => (
                        <span
                          key={tool}
                          className="rounded-full bg-bg px-2.5 py-0.5 text-[11px] font-medium text-ink-dim"
                        >
                          {tool}
                        </span>
                      ))}
                    </div>
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand opacity-90 transition-all group-hover:gap-2 group-hover:opacity-100">
                      Request <ArrowRight size={14} />
                    </span>
                  </div>
                </motion.button>
              )
            })}
          </AnimatePresence>
        </motion.div>
      </div>
    </section>
  )
}

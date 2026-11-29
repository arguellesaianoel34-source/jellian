import { useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { Award, Briefcase, CheckCircle2, Sparkles } from 'lucide-react'
import { usePortfolioCMS } from '../lib/useSiteContent'
import { SectionHeading } from './SectionHeading'

export function PortfolioSamples() {
  const { samples, certifications } = usePortfolioCMS()
  const [category, setCategory] = useState('All')

  const categories = useMemo(() => {
    const set = new Set<string>(['All'])
    samples.forEach((s) => {
      if (s.category) set.add(s.category)
    })
    return Array.from(set)
  }, [samples])

  const visible = useMemo(
    () => (category === 'All' ? samples : samples.filter((s) => s.category === category)),
    [samples, category],
  )

  return (
    <section id="portfolio" className="relative py-24 lg:py-32">
      <div className="container-full inner-wide">
        <div className="mb-10 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="[&>div]:mb-0">
            <SectionHeading eyebrow="Proven results" title="Portfolio Samples & Case Studies" />
          </div>

          <div className="flex flex-wrap gap-2">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`rounded-full border px-4 py-1.5 text-xs font-semibold transition-all ${
                  category === cat
                    ? 'border-brand bg-brand text-white shadow-xs'
                    : 'border-line bg-surface text-ink-dim hover:border-brand hover:text-ink'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Case Studies / Samples Grid */}
        <div className="grid gap-6 md:grid-cols-2">
          {visible.map((sample) => (
            <motion.article
              key={sample.id}
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.3 }}
              className="flex flex-col justify-between rounded-2xl border border-line bg-surface p-6 sm:p-7"
            >
              <div>
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-brand/10 px-3 py-1 text-xs font-semibold text-brand">
                    <Briefcase size={12} />
                    {sample.category}
                  </span>
                  <span className="text-xs text-ink-dim">{sample.client}</span>
                </div>
                <h3 className="mb-2 font-display text-xl text-ink">{sample.title}</h3>
                <p className="mb-4 text-sm leading-relaxed text-ink-dim">{sample.summary}</p>
              </div>

              <div className="border-t border-line pt-4">
                <p className="mb-3 flex items-center gap-1.5 text-xs font-semibold text-accent">
                  <CheckCircle2 size={14} />
                  {sample.outcome}
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {sample.tools.map((tool) => (
                    <span
                      key={tool}
                      className="rounded-md border border-line bg-bg px-2.5 py-0.5 text-[11px] font-medium text-ink-dim"
                    >
                      {tool}
                    </span>
                  ))}
                </div>
              </div>
            </motion.article>
          ))}
        </div>

        {/* Certifications & Achievements */}
        {certifications.length > 0 && (
          <div className="mt-16">
            <div className="mb-6 flex items-center gap-2">
              <Sparkles size={16} className="text-brand" />
              <h3 className="font-display text-xl text-ink">Certifications &amp; Training</h3>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {certifications.map((cert) => (
                <div
                  key={cert.id}
                  className="flex items-start gap-3.5 rounded-2xl border border-line bg-surface p-5"
                >
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-brand/10 text-brand">
                    <Award size={18} />
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-ink">{cert.title}</p>
                    <p className="mt-0.5 text-xs text-ink-dim">
                      {cert.issuer} · {cert.year}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  )
}

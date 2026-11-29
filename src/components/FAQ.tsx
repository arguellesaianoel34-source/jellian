import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ChevronDown, Clock, MessageSquare, Rocket } from 'lucide-react'
import { Reveal } from './Reveal'
import { SectionHeading } from './SectionHeading'

const steps = [
  {
    step: '01',
    icon: MessageSquare,
    title: 'Quick Discovery Chat',
    description:
      'Share your daily bottlenecks, preferred hours, and tools via the form or chat widget.',
  },
  {
    step: '02',
    icon: Clock,
    title: 'Workflow & Tool Setup',
    description:
      'We align on SOPs, communication channels (Slack, email, or Zoom), and timezone overlap.',
  },
  {
    step: '03',
    icon: Rocket,
    title: 'Reliable Daily Support',
    description:
      'Consistent execution with clear end-of-day updates so nothing slips through the cracks.',
  },
] as const

const faqs = [
  {
    q: 'Are you available for both full-time and part-time roles?',
    a: 'Yes! I am open to both full-time (40 hrs/week) and part-time arrangements depending on your workload and schedule needs.',
  },
  {
    q: 'Which timezones can you work with?',
    a: 'I am based in Iloilo City, Philippines (UTC+8) and regularly support clients across US (EST, CST, PST), Australian (AEST), and UK (GMT/BST) business hours.',
  },
  {
    q: 'What tools do you already use, and can you learn new ones?',
    a: 'I work daily with HubSpot, GoHighLevel (GHL), Apollo.io, Shopify, Google Workspace, Microsoft Office, Canva, Meta Business Suite, Slack, Zoom, and Trello—and I pick up new platforms quickly.',
  },
  {
    q: 'How do you handle communication and data confidentiality?',
    a: 'I provide proactive, clear updates via Slack, email, or your project tracker, and I treat all client data, CRM records, and credentials with strict confidentiality and NDA compliance.',
  },
  {
    q: 'Can we start with a paid trial or discovery call first?',
    a: 'Of course! A quick discovery call or short paid trial is a great way to make sure our workflow and communication style are a great fit.',
  },
] as const

export function FAQ() {
  const [openIndex, setOpenIndex] = useState<number | null>(0)

  return (
    <section id="faq" className="bg-bg-alt py-24 lg:py-32">
      <div className="container-full inner-wide">
        <SectionHeading eyebrow="How it works" title="Smooth Onboarding & FAQ" />

        {/* 3-step onboarding strip */}
        <div className="mb-14 grid gap-6 md:grid-cols-3">
          {steps.map((s, i) => {
            const IconComp = s.icon
            return (
              <Reveal key={s.step} delay={i * 0.08}>
                <motion.div
                  whileHover={{ y: -4 }}
                  transition={{ duration: 0.2 }}
                  className="group flex h-full flex-col rounded-2xl border border-line bg-surface p-6 transition-colors duration-300 hover:border-brand hover:shadow-md"
                >
                  <div className="mb-4 flex items-center justify-between">
                    <span className="grid h-11 w-11 place-items-center rounded-xl bg-brand/10 text-brand transition-colors duration-300 group-hover:bg-brand group-hover:text-white">
                      <IconComp size={20} />
                    </span>
                    <span className="font-display text-2xl font-bold text-ink-dim/30">
                      {s.step}
                    </span>
                  </div>
                  <h3 className="mb-2 font-display text-lg font-semibold text-ink">{s.title}</h3>
                  <p className="text-sm leading-relaxed text-ink-dim">{s.description}</p>
                </motion.div>
              </Reveal>
            )
          })}
        </div>

        {/* Interactive FAQ Accordion */}
        <Reveal delay={0.1}>
          <div className="mx-auto max-w-3xl space-y-3">
            {faqs.map((item, idx) => {
              const isOpen = openIndex === idx
              return (
                <div
                  key={item.q}
                  className="overflow-hidden rounded-2xl border border-line bg-surface transition-colors hover:border-brand/50"
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenIndex(isOpen ? null : idx)}
                    className="flex w-full items-center justify-between gap-4 px-6 py-4 text-left"
                  >
                    <span className="font-display text-base font-semibold text-ink sm:text-lg">
                      {item.q}
                    </span>
                    <ChevronDown
                      size={18}
                      className={`shrink-0 text-brand transition-transform duration-200 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                      >
                        <p className="border-t border-line/60 px-6 py-4 text-sm leading-relaxed text-ink-dim">
                          {item.a}
                        </p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              )
            })}
          </div>
        </Reveal>
      </div>
    </section>
  )
}

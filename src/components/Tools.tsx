import { motion } from 'framer-motion'
import { tools } from '../data/content'
import { SectionBg } from './SectionBg'
import { SectionHeading } from './SectionHeading'

export function Tools() {
  return (
    <section id="tools" className="relative overflow-hidden py-24 lg:py-32">
      <SectionBg image="https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?q=80&w=1600&auto=format&fit=crop" />
      <div className="container-full inner-wide relative">
        <SectionHeading eyebrow="My toolkit" title="Tools & Platforms" />

        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5 xl:grid-cols-6">
          {tools.map((tool, i) => (
            <motion.div
              key={tool}
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: i * 0.03 }}
              className="cursor-default rounded-xl border border-line bg-surface p-6 text-center font-semibold transition-colors hover:border-brand hover:text-brand"
            >
              {tool}
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}

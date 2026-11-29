import { motion } from 'framer-motion'
import { skills } from '../data/content'
import { SectionBg } from './SectionBg'
import { SectionHeading } from './SectionHeading'

export function Skills() {
  return (
    <section id="skills" className="relative overflow-hidden py-24 lg:py-32">
      <SectionBg image="https://images.unsplash.com/photo-1484480974693-6ca0a78fb36b?q=80&w=1600&auto=format&fit=crop" />
      <div className="container-full inner-wide relative">
        <SectionHeading eyebrow="What I bring" title="Core Skills" />

        <div className="mx-auto flex max-w-6xl flex-wrap justify-center gap-3.5">
          {skills.map((skill, i) => (
            <motion.span
              key={skill}
              initial={{ opacity: 0, y: 8 }}
              whileInView={{ opacity: 1, y: 0 }}
              whileHover={{ y: -3, scale: 1.04 }}
              whileTap={{ scale: 0.97 }}
              viewport={{ once: true }}
              transition={{ duration: 0.3, delay: i * 0.025 }}
              className="cursor-default rounded-full border border-line bg-surface px-5 py-3 text-sm font-medium text-ink transition-colors hover:border-brand hover:bg-brand/[0.04] hover:text-brand hover:shadow-sm"
            >
              {skill}
            </motion.span>
          ))}
        </div>
      </div>
    </section>
  )
}

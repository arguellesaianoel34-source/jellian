import { motion } from 'framer-motion'
import {
  ArrowRight,
  Crosshair,
  Database,
  FileSpreadsheet,
  FileText,
  Kanban,
  MessageSquare,
  Palette,
  Share2,
  ShoppingBag,
  Sparkles,
  Video,
  Wrench,
  Zap,
  type LucideIcon,
} from 'lucide-react'
import { tools } from '../data/content'
import { SectionBg } from './SectionBg'
import { SectionHeading } from './SectionHeading'

interface ToolMeta {
  icon: LucideIcon
  category: string
  usage: string
}

const toolMetaMap: Record<string, ToolMeta> = {
  'HubSpot CRM': { icon: Database, category: 'CRM & Sales', usage: 'Pipelines & contact hygiene' },
  'GoHighLevel (GHL)': { icon: Zap, category: 'CRM & Sales', usage: 'Workflows & follow-ups' },
  'Apollo.io': { icon: Crosshair, category: 'Lead Gen', usage: 'Prospecting & enrichment' },
  Shopify: { icon: ShoppingBag, category: 'E-Commerce', usage: 'Orders & client support' },
  'Google Workspace': { icon: FileSpreadsheet, category: 'Productivity', usage: 'Docs, Sheets & Gmail' },
  'Microsoft Office': { icon: FileText, category: 'Productivity', usage: 'Excel, Word & Outlook' },
  'Meta Business Suite': { icon: Share2, category: 'Marketing', usage: 'Scheduling & page inbox' },
  Canva: { icon: Palette, category: 'Design', usage: 'Brand & social graphics' },
  Zoom: { icon: Video, category: 'Communication', usage: 'Client calls & meetings' },
  Slack: { icon: MessageSquare, category: 'Communication', usage: 'Daily team collaboration' },
  Trello: { icon: Kanban, category: 'Project Mgmt', usage: 'Boards & task tracking' },
}

const fallbackMeta: ToolMeta = {
  icon: Wrench,
  category: 'Platform',
  usage: 'Daily operations',
}

function inquireAboutTool(toolName: string) {
  window.dispatchEvent(
    new CustomEvent('portfolio:select-service', { detail: toolName }),
  )
  document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' })
}

export function Tools() {
  return (
    <section id="tools" className="relative overflow-hidden py-24 lg:py-32">
      <SectionBg image="https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?q=80&w=1600&auto=format&fit=crop" />
      <div className="container-full inner-wide relative">
        <SectionHeading eyebrow="My toolkit" title="Tools & Platforms" />

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {tools.map((tool, i) => {
            const meta = toolMetaMap[tool] ?? fallbackMeta
            const IconComp = meta.icon
            return (
              <motion.button
                key={tool}
                type="button"
                onClick={() => inquireAboutTool(tool)}
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                whileHover={{ y: -4 }}
                whileTap={{ scale: 0.985 }}
                viewport={{ once: true, margin: '-40px' }}
                transition={{ duration: 0.28, delay: i * 0.03 }}
                className="group flex w-full cursor-pointer items-start gap-4 rounded-2xl border border-line bg-surface/95 p-5 text-left backdrop-blur-xs transition-colors duration-300 hover:border-brand hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40"
              >
                <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-brand/10 text-brand transition-all duration-300 group-hover:scale-105 group-hover:bg-brand group-hover:text-white">
                  <IconComp size={22} />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="mb-1 flex items-center justify-between gap-2">
                    <span className="inline-block rounded-full bg-bg px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-ink-dim">
                      {meta.category}
                    </span>
                    <ArrowRight
                      size={13}
                      className="shrink-0 text-brand opacity-0 transition-all duration-200 group-hover:translate-x-0.5 group-hover:opacity-100"
                    />
                  </div>
                  <h3 className="truncate font-display text-base font-semibold text-ink transition-colors group-hover:text-brand">
                    {tool}
                  </h3>
                  <p className="mt-0.5 text-xs text-ink-dim">{meta.usage}</p>
                </div>
              </motion.button>
            )
          })}

          {/* 12th card to keep 2/3/4-col grids balanced & highlight adaptability */}
          <motion.button
            type="button"
            onClick={() => inquireAboutTool('Your Custom Stack')}
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            whileHover={{ y: -4 }}
            whileTap={{ scale: 0.985 }}
            viewport={{ once: true, margin: '-40px' }}
            transition={{ duration: 0.28, delay: tools.length * 0.03 }}
            className="group flex w-full cursor-pointer items-start gap-4 rounded-2xl border border-dashed border-brand/40 bg-brand/5 p-5 text-left transition-colors duration-300 hover:border-brand hover:bg-brand/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40"
          >
            <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-brand text-white transition-transform duration-300 group-hover:scale-105">
              <Sparkles size={20} />
            </span>
            <div className="min-w-0 flex-1">
              <div className="mb-1 flex items-center justify-between gap-2">
                <span className="inline-block rounded-full bg-surface px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-brand">
                  Adaptable
                </span>
                <ArrowRight
                  size={13}
                  className="shrink-0 text-brand opacity-0 transition-all duration-200 group-hover:translate-x-0.5 group-hover:opacity-100"
                />
              </div>
              <h3 className="font-display text-base font-semibold text-ink">
                Your Custom Stack
              </h3>
              <p className="mt-0.5 text-xs text-ink-dim">Fast learner on new tools</p>
            </div>
          </motion.button>
        </div>
      </div>
    </section>
  )
}

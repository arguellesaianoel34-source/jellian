import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Download, Menu, X } from 'lucide-react'
import { navLinks, profile } from '../data/content'

export function Navbar() {
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <motion.header
      initial={{ y: -80, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
        scrolled ? 'border-b border-line bg-white/80 backdrop-blur-xl' : ''
      }`}
    >
      <div className="container-full flex items-center justify-between py-4">
        <a href="#home" className="font-display text-xl font-bold transition-opacity hover:opacity-70">
          {profile.firstName}
          <span className="text-brand">.</span>
        </a>

        {/* Desktop links */}
        <nav className="hidden items-center gap-8 md:flex">
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="link-underline text-sm font-medium text-ink-dim transition-colors hover:text-ink"
            >
              {link.label}
            </a>
          ))}
          <motion.a
            href={profile.resumeUrl}
            download={profile.resumeFilename}
            whileTap={{ scale: 0.95 }}
            className="group flex items-center gap-1.5 rounded-full border border-line px-4 py-2.5 text-sm font-semibold text-ink-dim transition-colors hover:border-brand hover:text-ink"
          >
            <Download size={16} className="transition-transform group-hover:translate-y-0.5" /> Resume
          </motion.a>
          <a
            href="#contact"
            className="rounded-full bg-brand px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-brand-2"
          >
            Hire Me
          </a>
        </nav>

        {/* Mobile toggle */}
        <button
          className="text-ink md:hidden"
          onClick={() => setOpen((v) => !v)}
          aria-label="Toggle menu"
        >
          {open ? <X size={26} /> : <Menu size={26} />}
        </button>
      </div>

      {/* Mobile menu */}
      <AnimatePresence>
        {open && (
          <motion.nav
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.2 }}
            className="mx-4 mb-3 flex flex-col gap-1 rounded-2xl border border-line bg-surface p-5 md:hidden"
          >
            {[...navLinks, { label: 'Hire Me', href: '#contact' }].map((link, i) => (
              <motion.a
                key={link.href}
                href={link.href}
                onClick={() => setOpen(false)}
                initial={{ opacity: 0, x: -12 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.05 }}
                className="rounded-lg px-2 py-2 text-ink-dim transition-colors hover:bg-surface-2 hover:text-ink"
              >
                {link.label}
              </motion.a>
            ))}
            <a
              href={profile.resumeUrl}
              download={profile.resumeFilename}
              onClick={() => setOpen(false)}
              className="mt-1 flex items-center gap-2 rounded-lg border border-line px-2 py-2 font-semibold text-ink transition-colors hover:bg-surface-2"
            >
              <Download size={16} /> Download Resume
            </a>
          </motion.nav>
        )}
      </AnimatePresence>
    </motion.header>
  )
}

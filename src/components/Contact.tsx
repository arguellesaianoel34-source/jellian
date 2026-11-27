import { useState, type FormEvent } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Mail, MapPin, Phone } from 'lucide-react'
import { Reveal } from './Reveal'
import { SectionBg } from './SectionBg'
import { supabase, isSupabaseConfigured } from '../lib/supabase'
import { useSiteProfile } from '../lib/useSiteContent'

interface FormState {
  name: string
  email: string
  message: string
}

const empty: FormState = { name: '', email: '', message: '' }

export function Contact() {
  const liveProfile = useSiteProfile()
  const [form, setForm] = useState<FormState>(empty)
  const [sent, setSent] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  const update =
    (key: keyof FormState) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      setForm((f) => ({ ...f, [key]: e.target.value }))

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setError('')

    // Persist the message to the backend so it lands in the admin inbox.
    if (isSupabaseConfigured && supabase) {
      setSubmitting(true)
      const { error: insertError } = await supabase.from('messages').insert({
        name: form.name.trim(),
        email: form.email.trim(),
        message: form.message.trim(),
      })
      setSubmitting(false)
      if (insertError) {
        setError('Sorry, something went wrong sending your message. Please try again.')
        return
      }
      setSent(true)
      setForm(empty)
      return
    }

    // No backend configured — fall back to opening the visitor's email client.
    const subject = `Portfolio inquiry from ${form.name}`
    const body = `Name: ${form.name}\nEmail: ${form.email}\n\n${form.message}`
    window.location.href = `mailto:${liveProfile.email}?subject=${encodeURIComponent(
      subject,
    )}&body=${encodeURIComponent(body)}`
    setSent(true)
    setForm(empty)
  }

  const field =
    'rounded-xl border border-line bg-bg px-4 py-3 text-sm text-ink outline-none transition-all focus:border-brand focus:ring-2 focus:ring-brand/15'

  return (
    <section id="contact" className="relative overflow-hidden py-24 lg:py-32">
      <SectionBg image="https://images.unsplash.com/photo-1600880292203-757bb62b4baf?q=80&w=1600&auto=format&fit=crop" />
      <div className="container-full inner-wide relative">
        <Reveal>
          <div className="grid gap-12 rounded-3xl border border-line bg-bg-alt p-8 sm:p-12 lg:grid-cols-2 lg:gap-16">
            {/* Left */}
            <div>
              <p className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-brand">
                Let's connect
              </p>
              <h2 className="font-display text-3xl font-semibold tracking-tight sm:text-4xl">
                Ready to lighten your workload?
              </h2>
              <p className="mt-4 mb-8 text-lg text-ink-dim">
                Let me handle the details so you can focus on growing your business. Reach out and
                let's talk about how I can support you.
              </p>
              <ul className="space-y-4">
                <li className="flex items-center gap-3 text-ink-dim">
                  <Mail size={20} className="text-brand" />
                  <a href={`mailto:${liveProfile.email}`} className="transition-colors hover:text-brand">
                    {liveProfile.email}
                  </a>
                </li>
                <li className="flex items-center gap-3 text-ink-dim">
                  <Phone size={20} className="text-brand" />
                  <a href={`tel:${liveProfile.phoneHref}`} className="transition-colors hover:text-brand">
                    {liveProfile.phone}
                  </a>
                </li>
                <li className="flex items-center gap-3 text-ink-dim">
                  <MapPin size={20} className="text-brand" />
                  {liveProfile.location}
                </li>
              </ul>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              <div className="flex flex-col gap-2">
                <label htmlFor="name" className="text-sm font-semibold text-ink-dim">
                  Name
                </label>
                <input id="name" maxLength={120} className={field} value={form.name} onChange={update('name')} placeholder="Your name" required />
              </div>
              <div className="flex flex-col gap-2">
                <label htmlFor="email" className="text-sm font-semibold text-ink-dim">
                  Email
                </label>
                <input id="email" type="email" maxLength={254} className={field} value={form.email} onChange={update('email')} placeholder="you@example.com" required />
              </div>
              <div className="flex flex-col gap-2">
                <label htmlFor="message" className="text-sm font-semibold text-ink-dim">
                  Message
                </label>
                <textarea id="message" rows={4} maxLength={2000} className={`${field} resize-y`} value={form.message} onChange={update('message')} placeholder="How can I help you?" required />
              </div>
              <button
                type="submit"
                disabled={submitting}
                className="rounded-full bg-brand py-3.5 font-semibold text-white transition-colors hover:bg-brand-2 disabled:opacity-60"
              >
                {submitting ? 'Sending…' : 'Send Message'}
              </button>
              {error && <p className="text-center text-sm text-red-500">{error}</p>}
              <AnimatePresence>
                {sent && (
                  <motion.p
                    initial={{ opacity: 0, y: -6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="text-center text-sm text-brand"
                  >
                    {isSupabaseConfigured
                      ? "Thanks! Your message has been sent — I'll get back to you soon."
                      : 'Thanks! Your email app will open to send the message.'}
                  </motion.p>
                )}
              </AnimatePresence>
            </form>
          </div>
        </Reveal>
      </div>
    </section>
  )
}

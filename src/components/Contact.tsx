import { useEffect, useRef, useState, type FormEvent } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Check, Clock, Copy, Mail, MapPin, Phone } from 'lucide-react'
import { services, tools } from '../data/content'
import { Reveal } from './Reveal'
import { SectionBg } from './SectionBg'
import { supabase, isSupabaseConfigured } from '../lib/supabase'
import { useSiteProfile } from '../lib/useSiteContent'

interface FormState {
  name: string
  email: string
  service: string
  message: string
}

const empty: FormState = { name: '', email: '', service: '', message: '' }

export function Contact() {
  const liveProfile = useSiteProfile()
  const [form, setForm] = useState<FormState>(empty)
  const [sent, setSent] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [copied, setCopied] = useState<'email' | 'phone' | null>(null)
  const [localTime, setLocalTime] = useState(() =>
    new Intl.DateTimeFormat('en-US', {
      timeZone: 'Asia/Manila',
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    }).format(new Date()),
  )
  const nameInputRef = useRef<HTMLInputElement | null>(null)

  useEffect(() => {
    const id = window.setInterval(() => {
      setLocalTime(
        new Intl.DateTimeFormat('en-US', {
          timeZone: 'Asia/Manila',
          hour: 'numeric',
          minute: '2-digit',
          hour12: true,
        }).format(new Date()),
      )
    }, 30_000)
    return () => window.clearInterval(id)
  }, [])

  useEffect(() => {
    const onSelectService = (event: Event) => {
      const selected = (event as CustomEvent<string>).detail
      if (!selected) return
      const isListedService = services.some((s) => s.title === selected)
      const isListedTool = tools.includes(selected) || selected === 'Your Custom Stack'
      setSent(false)
      setForm((prev) => ({
        ...prev,
        service: isListedService ? selected : prev.service,
        message:
          prev.message.trim().length === 0
            ? isListedService
              ? `Hi, I'm interested in your ${selected} service.`
              : isListedTool
                ? selected === 'Your Custom Stack'
                  ? `Hi, I'd like to ask about your experience with our team's tools and workflow.`
                  : `Hi, we use ${selected} and would like to discuss VA support.`
                : `Hi, I'd like to ask about your experience as ${selected}.`
            : prev.message,
      }))
      window.setTimeout(() => nameInputRef.current?.focus(), 450)
    }
    window.addEventListener('portfolio:select-service', onSelectService)
    return () => window.removeEventListener('portfolio:select-service', onSelectService)
  }, [])

  const copyText = (key: 'email' | 'phone', value: string) => {
    navigator.clipboard?.writeText(value).then(() => {
      setCopied(key)
      window.setTimeout(() => setCopied((prev) => (prev === key ? null : prev)), 2000)
    })
  }

  const update =
    (key: keyof FormState) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
      setForm((f) => ({ ...f, [key]: e.target.value }))

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setError('')

    const fullMessage = form.service
      ? `[Service: ${form.service}]\n\n${form.message.trim()}`
      : form.message.trim()

    // Persist the message to the backend so it lands in the admin inbox.
    if (isSupabaseConfigured && supabase) {
      setSubmitting(true)
      const { error: insertError } = await supabase.from('messages').insert({
        name: form.name.trim(),
        email: form.email.trim(),
        message: fullMessage,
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
    const subject = form.service
      ? `${form.service} inquiry from ${form.name}`
      : `Portfolio inquiry from ${form.name}`
    const body = `Name: ${form.name}\nEmail: ${form.email}\n\n${fullMessage}`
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
          <div className="grid gap-10 rounded-3xl border border-line bg-bg-alt p-6 sm:p-12 lg:grid-cols-2 lg:gap-16">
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
                <li className="flex flex-wrap items-center gap-2.5 text-ink-dim">
                  <Mail size={20} className="shrink-0 text-brand" />
                  <a href={`mailto:${liveProfile.email}`} className="min-w-0 break-all transition-colors hover:text-brand">
                    {liveProfile.email}
                  </a>
                  <button
                    type="button"
                    onClick={() => copyText('email', liveProfile.email)}
                    aria-label="Copy email address"
                    className="inline-flex items-center gap-1 rounded-full border border-line bg-surface px-2 py-0.5 text-[11px] font-medium text-ink-dim transition-colors hover:border-brand hover:text-brand"
                  >
                    {copied === 'email' ? <Check size={11} /> : <Copy size={11} />}
                    {copied === 'email' ? 'Copied' : 'Copy'}
                  </button>
                </li>
                <li className="flex flex-wrap items-center gap-2.5 text-ink-dim">
                  <Phone size={20} className="shrink-0 text-brand" />
                  <a href={`tel:${liveProfile.phoneHref}`} className="transition-colors hover:text-brand">
                    {liveProfile.phone}
                  </a>
                  <button
                    type="button"
                    onClick={() => copyText('phone', liveProfile.phone)}
                    aria-label="Copy phone number"
                    className="inline-flex items-center gap-1 rounded-full border border-line bg-surface px-2 py-0.5 text-[11px] font-medium text-ink-dim transition-colors hover:border-brand hover:text-brand"
                  >
                    {copied === 'phone' ? <Check size={11} /> : <Copy size={11} />}
                    {copied === 'phone' ? 'Copied' : 'Copy'}
                  </button>
                </li>
                <li className="flex items-center gap-2.5 text-ink-dim">
                  <MapPin size={20} className="shrink-0 text-brand" />
                  <span>{liveProfile.location}</span>
                </li>
                <li className="flex items-center gap-2.5 text-ink-dim">
                  <Clock size={20} className="shrink-0 text-brand" />
                  <span>
                    Local time: <strong className="font-semibold text-ink">{localTime}</strong> (UTC+8 · Flexible with US/UK/AU hours)
                  </span>
                </li>
              </ul>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              <div className="flex flex-col gap-2">
                <label htmlFor="name" className="text-sm font-semibold text-ink-dim">
                  Name
                </label>
                <input ref={nameInputRef} id="name" maxLength={120} className={field} value={form.name} onChange={update('name')} placeholder="Your name" required />
              </div>
              <div className="flex flex-col gap-2">
                <label htmlFor="email" className="text-sm font-semibold text-ink-dim">
                  Email
                </label>
                <input id="email" type="email" maxLength={254} className={field} value={form.email} onChange={update('email')} placeholder="you@example.com" required />
              </div>
              <div className="flex flex-col gap-2">
                <label htmlFor="service" className="text-sm font-semibold text-ink-dim">
                  Service Needed <span className="font-normal text-ink-dim/70">(optional)</span>
                </label>
                <select id="service" className={field} value={form.service} onChange={update('service')}>
                  <option value="">General Inquiry / Multiple Services</option>
                  {services.map((s) => (
                    <option key={s.title} value={s.title}>
                      {s.title}
                    </option>
                  ))}
                </select>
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

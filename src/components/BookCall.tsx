import { useState, type FormEvent } from 'react'
import { Calendar, CheckCircle2, Clock, Globe, Send } from 'lucide-react'
import { isSupabaseConfigured, supabase, type AppointmentRow } from '../lib/supabase'
import { usePortfolioCMS } from '../lib/useSiteContent'
import { SectionHeading } from './SectionHeading'

const TIME_SLOTS = [
  '09:00 AM',
  '10:30 AM',
  '01:00 PM',
  '03:00 PM',
  '05:00 PM',
  '08:00 PM',
  '10:00 PM',
]

export function BookCall() {
  const { availability, services } = usePortfolioCMS()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [service, setService] = useState(services[0]?.title ?? 'General VA Support')
  const [date, setDate] = useState('')
  const [time, setTime] = useState(TIME_SLOTS[0])
  const [timezone, setTimezone] = useState(
    () => Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC+8',
  )
  const [notes, setNotes] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [booked, setBooked] = useState(false)

  const todayMin = new Date().toISOString().split('T')[0]

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setError('')
    const cleanName = name.trim()
    const cleanEmail = email.trim()
    if (!cleanName || !cleanEmail || !date) {
      setError('Please enter your name, email, and preferred date.')
      return
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setError('Please enter a valid email address.')
      return
    }

    setSubmitting(true)
    const entry: AppointmentRow = {
      id: `local-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      client_name: cleanName.slice(0, 120),
      client_email: cleanEmail.slice(0, 254),
      service_interest: service,
      preferred_date: date,
      preferred_time: time,
      timezone: timezone.trim() || 'UTC+8',
      notes: notes.trim().slice(0, 1000),
      status: 'pending',
      created_at: new Date().toISOString(),
    }

    // Save to localStorage backup
    try {
      const raw = window.localStorage.getItem('portfolio_appointments_v1')
      const list: AppointmentRow[] = raw ? JSON.parse(raw) : []
      list.unshift(entry)
      window.localStorage.setItem('portfolio_appointments_v1', JSON.stringify(list.slice(0, 100)))
    } catch {}

    // Persist to Supabase if configured
    if (isSupabaseConfigured && supabase) {
      try {
        await supabase.from('appointments').insert({
          client_name: entry.client_name,
          client_email: entry.client_email,
          service_interest: entry.service_interest,
          preferred_date: entry.preferred_date,
          preferred_time: entry.preferred_time,
          timezone: entry.timezone,
          notes: entry.notes,
          status: 'pending',
        })
      } catch {
        // localStorage backup already saved
      }
    }

    setSubmitting(false)
    setBooked(true)
    setName('')
    setEmail('')
    setNotes('')
  }

  const field =
    'w-full rounded-xl border border-line bg-bg px-4 py-2.5 text-sm text-ink outline-none transition-all focus:border-brand focus:ring-2 focus:ring-brand/15'

  return (
    <section id="book" className="relative py-24 lg:py-32">
      <div className="container-full inner-wide">
        <div className="grid gap-10 lg:grid-cols-5 lg:items-start">
          {/* Availability Info */}
          <div className="lg:col-span-2">
            <SectionHeading eyebrow="Schedule a consultation" title="Book a Discovery Call" />
            <p className="mb-6 text-sm leading-relaxed text-ink-dim">{availability.bookingNote}</p>

            <div className="flex flex-col gap-3 rounded-2xl border border-line bg-surface p-5">
              <div className="flex items-center gap-2.5">
                <span
                  className={`h-2.5 w-2.5 rounded-full ${
                    availability.acceptingClients ? 'bg-emerald-500' : 'bg-amber-500'
                  }`}
                />
                <span className="text-sm font-semibold text-ink">{availability.statusLabel}</span>
              </div>
              <div className="flex items-start gap-2.5 text-xs text-ink-dim">
                <Calendar size={14} className="mt-0.5 shrink-0 text-brand" />
                <span>{availability.weeklyDays}</span>
              </div>
              <div className="flex items-start gap-2.5 text-xs text-ink-dim">
                <Clock size={14} className="mt-0.5 shrink-0 text-brand" />
                <span>{availability.workingHours}</span>
              </div>
              <div className="flex items-start gap-2.5 text-xs text-ink-dim">
                <Globe size={14} className="mt-0.5 shrink-0 text-brand" />
                <span>Base Timezone: {availability.timezone}</span>
              </div>
            </div>
          </div>

          {/* Booking Form */}
          <div className="lg:col-span-3">
            {booked ? (
              <div className="flex flex-col items-center justify-center rounded-2xl border border-line bg-surface p-10 text-center">
                <CheckCircle2 size={40} className="mb-3 text-emerald-500" />
                <h3 className="mb-2 font-display text-xl text-ink">Consultation Request Sent</h3>
                <p className="mb-6 max-w-md text-sm text-ink-dim">
                  Thank you! Your preferred date and time have been logged. I&apos;ll send a calendar
                  invite to your email shortly.
                </p>
                <button
                  type="button"
                  onClick={() => setBooked(false)}
                  className="rounded-full border border-line px-5 py-2 text-xs font-semibold text-ink hover:border-brand"
                >
                  Book another time
                </button>
              </div>
            ) : (
              <form
                onSubmit={handleSubmit}
                className="flex flex-col gap-4 rounded-2xl border border-line bg-surface p-6 sm:p-8"
              >
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-ink-dim">Your Name</label>
                    <input
                      type="text"
                      required
                      maxLength={120}
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Alex Morgan"
                      className={field}
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-ink-dim">Email Address</label>
                    <input
                      type="email"
                      required
                      maxLength={254}
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="alex@company.com"
                      className={field}
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-medium text-ink-dim">Service Needed</label>
                  <select
                    value={service}
                    onChange={(e) => setService(e.target.value)}
                    className={field}
                  >
                    {services
                      .filter((s) => s.enabled !== false)
                      .map((s) => (
                        <option key={s.id} value={s.title}>
                          {s.title}
                        </option>
                      ))}
                    <option value="Full-Time Executive VA">Full-Time Executive VA</option>
                    <option value="Part-Time / Project Support">Part-Time / Project Support</option>
                  </select>
                </div>

                <div className="grid gap-4 sm:grid-cols-3">
                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-ink-dim">Preferred Date</label>
                    <input
                      type="date"
                      required
                      min={todayMin}
                      value={date}
                      onChange={(e) => setDate(e.target.value)}
                      className={field}
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-ink-dim">Preferred Time</label>
                    <select value={time} onChange={(e) => setTime(e.target.value)} className={field}>
                      {TIME_SLOTS.map((slot) => (
                        <option key={slot} value={slot}>
                          {slot}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-ink-dim">Your Timezone</label>
                    <input
                      type="text"
                      value={timezone}
                      onChange={(e) => setTimezone(e.target.value)}
                      placeholder="EST / PST / UTC+8"
                      className={field}
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-medium text-ink-dim">
                    Project / Role Notes (optional)
                  </label>
                  <textarea
                    rows={3}
                    maxLength={1000}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Share your goals, tools you use, or estimated weekly hours…"
                    className={field}
                  />
                </div>

                {error && <p className="text-xs font-medium text-red-500">{error}</p>}

                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-brand px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-brand-2 disabled:opacity-60"
                >
                  <Send size={15} />
                  {submitting ? 'Submitting…' : 'Request Consultation'}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}

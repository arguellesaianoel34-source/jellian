import { useMemo, useState, type FormEvent } from 'react'
import { Calendar, CheckCircle2, Clock, Globe, Send } from 'lucide-react'
import { isSupabaseConfigured, supabase, type AppointmentRow } from '../lib/supabase'
import {
  CLIENT_TIME_SLOTS,
  PH_TIMEZONE,
  convertClientTimeToPh,
  getAllTimezoneOptions,
} from '../lib/timezone'
import { usePortfolioCMS } from '../lib/useSiteContent'
import { SectionHeading } from './SectionHeading'

function getTodayLocalDate(): string {
  return new Intl.DateTimeFormat('en-CA', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date())
}

export function BookCall() {
  const { availability, services } = usePortfolioCMS()
  const detectedTz = useMemo(() => {
    try {
      return Intl.DateTimeFormat().resolvedOptions().timeZone || PH_TIMEZONE
    } catch {
      return PH_TIMEZONE
    }
  }, [])

  const timezoneOptions = useMemo(() => getAllTimezoneOptions(detectedTz), [detectedTz])

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [service, setService] = useState(services[0]?.title ?? 'General VA Support')
  const [date, setDate] = useState(() => getTodayLocalDate())
  const [timezone, setTimezone] = useState(detectedTz)
  const [selectedTime, setSelectedTime] = useState('09:00')
  const [notes, setNotes] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [booked, setBooked] = useState(false)
  const [lastSummary, setLastSummary] = useState('')

  const todayMin = getTodayLocalDate()

  const conversion = useMemo(
    () => convertClientTimeToPh(date, selectedTime, timezone),
    [date, selectedTime, timezone],
  )

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setError('')
    const cleanName = name.trim()
    const cleanEmail = email.trim()
    if (!cleanName || !cleanEmail || !date || !selectedTime) {
      setError('Please enter your name, email, date, and preferred time.')
      return
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setError('Please enter a valid email address.')
      return
    }

    setSubmitting(true)
    const phTimeStr = `${conversion.phTimeLabel} PH`
    const storedTimeStr =
      timezone === PH_TIMEZONE
        ? phTimeStr
        : `${phTimeStr} (${conversion.clientTimeLabel} ${timezone})`

    const entry: AppointmentRow = {
      id: `local-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      client_name: cleanName.slice(0, 120),
      client_email: cleanEmail.slice(0, 254),
      service_interest: service,
      preferred_date: conversion.phDateISO,
      preferred_time: storedTimeStr,
      timezone,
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

    setLastSummary(
      `${conversion.clientTimeLabel} (${timezone}) · ${conversion.phDateLabel} at ${conversion.phTimeLabel} PH Time`,
    )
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
                <span>Admin Base Timezone: Philippine Time (Asia/Manila, UTC+8)</span>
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
                  Thank you! Your call for <strong className="text-ink">{lastSummary}</strong> has
                  been logged.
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

                {/* Client Date & Timezone */}
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-ink-dim">
                      Your Preferred Date
                    </label>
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
                    <label className="mb-1.5 block text-xs font-medium text-ink-dim">
                      Select Your Timezone
                    </label>
                    <select
                      value={timezone}
                      onChange={(e) => setTimezone(e.target.value)}
                      className={field}
                    >
                      {timezoneOptions.map((tz) => (
                        <option key={tz.value} value={tz.value}>
                          {tz.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Client Time Slots + Custom Time */}
                <div>
                  <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                    <label className="text-xs font-medium text-ink-dim">
                      Select Your Preferred Time ({timezone})
                    </label>
                    <input
                      type="time"
                      value={selectedTime}
                      onChange={(e) => setSelectedTime(e.target.value)}
                      className="rounded-lg border border-line bg-bg px-2.5 py-1 font-mono text-xs text-ink outline-none focus:border-brand"
                      aria-label="Custom time"
                    />
                  </div>
                  <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
                    {CLIENT_TIME_SLOTS.map((slot) => {
                      const active = slot.value === selectedTime
                      return (
                        <button
                          key={slot.value}
                          type="button"
                          onClick={() => setSelectedTime(slot.value)}
                          className={`rounded-xl border px-2.5 py-2 text-center font-mono text-xs font-semibold transition-all ${
                            active
                              ? 'border-brand bg-brand/15 text-ink ring-2 ring-brand/20'
                              : 'border-line bg-bg text-ink-dim hover:border-brand/60 hover:text-ink'
                          }`}
                        >
                          {slot.label}
                        </button>
                      )
                    })}
                  </div>
                </div>

                {/* Automatic Philippine Time Equivalent */}
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-brand/30 bg-brand/5 px-4 py-3">
                  <div className="flex items-center gap-2 text-xs text-ink-dim">
                    <Globe size={15} className="shrink-0 text-brand" />
                    <span>
                      Your selection (<strong className="text-ink">{conversion.clientTimeLabel}</strong>{' '}
                      in {timezone})
                    </span>
                  </div>
                  <div className="text-right">
                    <span className="block text-[11px] font-medium text-ink-dim">
                      Philippine Time (Asia/Manila)
                    </span>
                    <span className="font-mono text-sm font-bold text-brand">
                      {conversion.phDateLabel} · {conversion.phTimeLabel} PH
                    </span>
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
                  {submitting
                    ? 'Submitting…'
                    : `Request Call (${conversion.clientTimeLabel} · ${conversion.phTimeLabel} PH)`}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}

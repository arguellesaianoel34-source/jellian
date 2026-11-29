import { useMemo, useState, type FormEvent } from 'react'
import {
  Calendar,
  Check,
  CheckSquare,
  ChevronLeft,
  ChevronRight,
  Clock,
  Copy,
  DollarSign,
  ExternalLink,
  Eye,
  Mail,
  Plus,
  Save,
  Square,
  Trash2,
  Users,
  X,
} from 'lucide-react'
import type {
  AppointmentRow,
  ClientRow,
  InvoiceRow,
  VaTaskRow,
} from '../lib/supabase'
import type { AvailabilitySettings } from '../lib/useSiteContent'

// ----- Appointments & Availability Panel -----

export function AppointmentsPanel({
  appointments,
  availability,
  onUpdateStatus,
  onDelete,
  onSaveAvailability,
}: {
  appointments: AppointmentRow[]
  availability: AvailabilitySettings
  onUpdateStatus: (id: string, status: AppointmentRow['status']) => Promise<void>
  onDelete: (id: string) => Promise<void>
  onSaveAvailability: (next: AvailabilitySettings) => Promise<void>
}) {
  const [avail, setAvail] = useState<AvailabilitySettings>(availability)
  const [savingAvail, setSavingAvail] = useState(false)
  const [savedAvail, setSavedAvail] = useState(false)
  const [calMonth, setCalMonth] = useState(() => {
    const now = new Date()
    return new Date(now.getFullYear(), now.getMonth(), 1)
  })
  const [selectedDate, setSelectedDate] = useState<string | null>(null)
  const [modalDate, setModalDate] = useState<string | null>(null)
  const [emailDraftApt, setEmailDraftApt] = useState<AppointmentRow | null>(null)
  const [emailSubject, setEmailSubject] = useState('')
  const [emailBody, setEmailBody] = useState('')
  const [copiedEmail, setCopiedEmail] = useState(false)

  const openAcceptAndEmail = async (apt: AppointmentRow) => {
    if (apt.status !== 'confirmed') {
      await onUpdateStatus(apt.id, 'confirmed')
    }
    const subj = `Confirmed: Discovery Call on ${apt.preferred_date} (${apt.preferred_time})`
    const body = `Hi ${apt.client_name},\n\nYour discovery call for ${apt.service_interest} has been confirmed!\n\nDate: ${apt.preferred_date}\nTime: ${apt.preferred_time}\n\nPlease let me know if you need a Google Meet or Zoom link, or if anything changes.\n\nLooking forward to speaking with you!\n\nBest regards,\nJelian`
    setEmailDraftApt({ ...apt, status: 'confirmed' })
    setEmailSubject(subj)
    setEmailBody(body)
    setCopiedEmail(false)
  }

  const bookingsByDate = useMemo(() => {
    const map = new Map<string, AppointmentRow[]>()
    appointments.forEach((apt) => {
      if (!apt.preferred_date) return
      const existing = map.get(apt.preferred_date) ?? []
      map.set(apt.preferred_date, [...existing, apt])
    })
    return map
  }, [appointments])

  const calendarDays = useMemo(() => {
    const year = calMonth.getFullYear()
    const month = calMonth.getMonth()
    const firstWeekday = new Date(year, month, 1).getDay()
    const daysInMonth = new Date(year, month + 1, 0).getDate()
    const cells: Array<{ dateStr: string | null; day: number | null }> = []
    for (let i = 0; i < firstWeekday; i++) cells.push({ dateStr: null, day: null })
    for (let d = 1; d <= daysInMonth; d++) {
      const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`
      cells.push({ dateStr, day: d })
    }
    return cells
  }, [calMonth])

  const visibleAppointments = useMemo(
    () =>
      selectedDate
        ? appointments.filter((a) => a.preferred_date === selectedDate)
        : appointments,
    [appointments, selectedDate],
  )

  const handleSaveAvail = async (e: FormEvent) => {
    e.preventDefault()
    setSavingAvail(true)
    setSavedAvail(false)
    await onSaveAvailability(avail)
    setSavingAvail(false)
    setSavedAvail(true)
    setTimeout(() => setSavedAvail(false), 3000)
  }

  const field =
    'w-full rounded-xl border border-line bg-bg px-3.5 py-2 text-sm text-ink outline-none focus:border-brand focus:ring-2 focus:ring-brand/15'

  return (
    <div className="flex flex-col gap-6">
      {/* Availability Settings */}
      <form onSubmit={handleSaveAvail} className="rounded-2xl border border-line bg-surface p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="font-display text-lg text-ink">Availability Settings</h3>
            <p className="text-xs text-ink-dim">
              Displayed publicly on your Book a Discovery Call section
            </p>
          </div>
          <div className="flex items-center gap-3">
            {savedAvail && <span className="text-xs font-semibold text-emerald-500">Saved!</span>}
            <button
              type="submit"
              disabled={savingAvail}
              className="inline-flex items-center gap-1.5 rounded-full bg-brand px-4 py-2 text-xs font-semibold text-white hover:bg-brand-2 disabled:opacity-60"
            >
              <Save size={13} />
              {savingAvail ? 'Saving…' : 'Save Availability'}
            </button>
          </div>
        </div>

        <div className="mb-4 flex items-center gap-2">
          <input
            id="acceptingClients"
            type="checkbox"
            checked={avail.acceptingClients}
            onChange={(e) => setAvail({ ...avail, acceptingClients: e.target.checked })}
            className="h-4 w-4 accent-brand"
          />
          <label htmlFor="acceptingClients" className="text-sm font-medium text-ink">
            Currently accepting new clients (green indicator)
          </label>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs text-ink-dim">Status Headline</label>
            <input
              type="text"
              value={avail.statusLabel}
              onChange={(e) => setAvail({ ...avail, statusLabel: e.target.value })}
              className={field}
            />
          </div>
          <div>
            <label className="mb-1 block text-xs text-ink-dim">Base Timezone</label>
            <input
              type="text"
              value={avail.timezone}
              onChange={(e) => setAvail({ ...avail, timezone: e.target.value })}
              className={field}
            />
          </div>
          <div>
            <label className="mb-1 block text-xs text-ink-dim">Weekly Schedule</label>
            <input
              type="text"
              value={avail.weeklyDays}
              onChange={(e) => setAvail({ ...avail, weeklyDays: e.target.value })}
              className={field}
            />
          </div>
          <div>
            <label className="mb-1 block text-xs text-ink-dim">Working Hours / Overlap</label>
            <input
              type="text"
              value={avail.workingHours}
              onChange={(e) => setAvail({ ...avail, workingHours: e.target.value })}
              className={field}
            />
          </div>
        </div>
        <div className="mt-3">
          <label className="mb-1 block text-xs text-ink-dim">Booking Intro Note</label>
          <input
            type="text"
            value={avail.bookingNote}
            onChange={(e) => setAvail({ ...avail, bookingNote: e.target.value })}
            className={field}
          />
        </div>
      </form>

      {/* Consultation Bookings Calendar + List */}
      <section className="rounded-2xl border border-line bg-surface p-6">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="font-display text-lg text-ink">Consultation Bookings Calendar</h3>
            <p className="text-xs text-ink-dim">
              Highlighted dates have scheduled calls (PH Time base) — click a date to filter
            </p>
          </div>
          <div className="flex items-center gap-2">
            {selectedDate && (
              <button
                type="button"
                onClick={() => setSelectedDate(null)}
                className="rounded-full border border-line px-3 py-1.5 text-xs font-semibold text-brand hover:border-brand"
              >
                Show All ({appointments.length})
              </button>
            )}
            <button
              type="button"
              onClick={() =>
                setCalMonth(new Date(calMonth.getFullYear(), calMonth.getMonth() - 1, 1))
              }
              aria-label="Previous month"
              className="rounded-full border border-line p-1.5 text-ink-dim hover:border-brand hover:text-ink"
            >
              <ChevronLeft size={15} />
            </button>
            <span className="min-w-[130px] text-center text-xs font-semibold text-ink">
              {calMonth.toLocaleDateString(undefined, { month: 'long', year: 'numeric' })}
            </span>
            <button
              type="button"
              onClick={() =>
                setCalMonth(new Date(calMonth.getFullYear(), calMonth.getMonth() + 1, 1))
              }
              aria-label="Next month"
              className="rounded-full border border-line p-1.5 text-ink-dim hover:border-brand hover:text-ink"
            >
              <ChevronRight size={15} />
            </button>
          </div>
        </div>

        {/* Month Grid */}
        <div className="mb-6 grid grid-cols-7 gap-1.5">
          {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((wd) => (
            <div key={wd} className="pb-1 text-center text-[11px] font-semibold text-ink-dim">
              {wd}
            </div>
          ))}
          {calendarDays.map((cell, idx) => {
            if (!cell.dateStr || !cell.day) {
              return <div key={`empty-${idx}`} className="h-14 rounded-xl bg-bg/30" />
            }
            const dayBookings = bookingsByDate.get(cell.dateStr) ?? []
            const hasBooking = dayBookings.length > 0
            const isSelected = selectedDate === cell.dateStr
            const hasPending = dayBookings.some((b) => b.status === 'pending')
            return (
              <button
                key={cell.dateStr}
                type="button"
                onClick={() => {
                  setSelectedDate(cell.dateStr)
                  setModalDate(cell.dateStr)
                  setEmailDraftApt(null)
                }}
                className={`flex h-14 flex-col items-start justify-between rounded-xl border p-1.5 text-left transition-all ${
                  isSelected
                    ? 'border-brand bg-brand/15 ring-2 ring-brand/25'
                    : hasBooking
                      ? hasPending
                        ? 'border-amber-500/40 bg-amber-500/10 hover:border-brand'
                        : 'border-emerald-500/40 bg-emerald-500/10 hover:border-brand'
                      : 'border-line bg-bg/50 hover:border-brand/50'
                }`}
              >
                <span className="text-xs font-semibold text-ink">{cell.day}</span>
                {hasBooking && (
                  <span
                    className={`w-full truncate rounded px-1 py-0.5 text-[10px] font-semibold ${
                      hasPending
                        ? 'bg-amber-500/20 text-amber-400'
                        : 'bg-emerald-500/20 text-emerald-400'
                    }`}
                  >
                    {dayBookings.length} call{dayBookings.length > 1 ? 's' : ''}
                  </span>
                )}
              </button>
            )
          })}
        </div>

        <div className="mb-3 flex items-center justify-between border-t border-line pt-4">
          <h4 className="text-sm font-semibold text-ink">
            {selectedDate ? `Bookings on ${selectedDate}` : 'All Consultation Bookings'}
          </h4>
          <span className="text-xs text-ink-dim">
            {visibleAppointments.length} booking{visibleAppointments.length !== 1 ? 's' : ''}
          </span>
        </div>

        {visibleAppointments.length === 0 ? (
          <p className="rounded-xl border border-dashed border-line py-10 text-center text-sm text-ink-dim">
            {selectedDate ? `No bookings on ${selectedDate}.` : 'No consultation requests yet.'}
          </p>
        ) : (
          <div className="flex flex-col divide-y divide-line">
            {visibleAppointments.map((apt) => (
              <div
                key={apt.id}
                className="flex flex-wrap items-start justify-between gap-4 py-4 first:pt-0 last:pb-0"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-semibold text-ink">{apt.client_name}</span>
                    <span className="text-xs text-ink-dim">{apt.client_email}</span>
                    <span className="rounded-full bg-brand/10 px-2.5 py-0.5 text-[11px] font-semibold text-brand">
                      {apt.service_interest}
                    </span>
                  </div>
                  <div className="mt-1.5 flex flex-wrap items-center gap-3 text-xs text-ink-dim">
                    <span className="inline-flex items-center gap-1 font-medium text-ink">
                      <Calendar size={12} className="text-brand" />
                      {apt.preferred_date}
                    </span>
                    <span className="inline-flex items-center gap-1 font-mono font-semibold text-brand">
                      <Clock size={12} />
                      {apt.preferred_time}
                    </span>
                  </div>
                  {apt.notes && <p className="mt-2 text-xs text-ink-dim">{apt.notes}</p>}
                </div>

                <div className="flex items-center gap-2">
                  <select
                    value={apt.status}
                    onChange={(e) =>
                      void onUpdateStatus(apt.id, e.target.value as AppointmentRow['status'])
                    }
                    className="rounded-xl border border-line bg-bg px-3 py-1.5 text-xs font-medium text-ink outline-none focus:border-brand"
                  >
                    <option value="pending">Pending</option>
                    <option value="confirmed">Confirmed</option>
                    <option value="completed">Completed</option>
                    <option value="cancelled">Cancelled</option>
                  </select>
                  <button
                    type="button"
                    onClick={() => void onDelete(apt.id)}
                    aria-label="Delete booking"
                    className="p-2 text-ink-dim hover:text-red-500"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Date Booking Modal (Accept & Direct to Email Confirmation) */}
      {modalDate && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-ink/50 p-4 backdrop-blur-xs"
          onClick={() => {
            setModalDate(null)
            setEmailDraftApt(null)
          }}
        >
          <div
            className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-line bg-surface p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4 flex items-center justify-between border-b border-line pb-3">
              <div>
                <h3 className="font-display text-lg text-ink">
                  Bookings on {modalDate}
                </h3>
                <p className="text-xs text-ink-dim">
                  Accept a booking to confirm and send an email directly to the client
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setModalDate(null)
                  setEmailDraftApt(null)
                }}
                aria-label="Close modal"
                className="rounded-full p-1.5 text-ink-dim hover:bg-bg hover:text-ink"
              >
                <X size={18} />
              </button>
            </div>

            {(bookingsByDate.get(modalDate) ?? []).length === 0 ? (
              <p className="py-8 text-center text-sm text-ink-dim">
                No bookings scheduled on {modalDate}.
              </p>
            ) : (
              <div className="flex flex-col gap-3">
                {(bookingsByDate.get(modalDate) ?? []).map((apt) => (
                  <div
                    key={apt.id}
                    className="rounded-xl border border-line bg-bg/60 p-4"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-sm font-semibold text-ink">{apt.client_name}</span>
                          <span
                            className={`rounded-full px-2 py-0.5 text-[11px] font-semibold capitalize ${
                              apt.status === 'confirmed'
                                ? 'bg-emerald-500/15 text-emerald-400'
                                : apt.status === 'cancelled'
                                  ? 'bg-red-500/15 text-red-400'
                                  : 'bg-amber-500/15 text-amber-400'
                            }`}
                          >
                            {apt.status}
                          </span>
                        </div>
                        <p className="text-xs text-ink-dim">{apt.client_email}</p>
                        <p className="mt-1 font-mono text-xs font-semibold text-brand">
                          {apt.preferred_time}
                        </p>
                        <p className="mt-0.5 text-xs text-ink-dim">{apt.service_interest}</p>
                        {apt.notes && <p className="mt-2 text-xs text-ink-dim">{apt.notes}</p>}
                      </div>

                      <button
                        type="button"
                        onClick={() => void openAcceptAndEmail(apt)}
                        className="inline-flex items-center gap-1.5 rounded-full bg-brand px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-brand-2"
                      >
                        <Check size={14} />
                        {apt.status === 'confirmed' ? 'Email Client' : 'Accept & Confirm'}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Direct Email Confirmation Form */}
            {emailDraftApt && (
              <div className="mt-5 rounded-xl border border-brand/30 bg-brand/5 p-4">
                <div className="mb-3 flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand">
                    <Mail size={14} />
                    Confirm via Email to {emailDraftApt.client_email}
                  </span>
                  <span className="text-[11px] font-semibold text-emerald-500">
                    Status set to Confirmed
                  </span>
                </div>

                <div className="flex flex-col gap-2.5">
                  <input
                    type="text"
                    value={emailSubject}
                    onChange={(e) => setEmailSubject(e.target.value)}
                    className={field}
                  />
                  <textarea
                    rows={5}
                    value={emailBody}
                    onChange={(e) => setEmailBody(e.target.value)}
                    className={field}
                  />
                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <a
                      href={`https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(
                        emailDraftApt.client_email,
                      )}&su=${encodeURIComponent(emailSubject)}&body=${encodeURIComponent(emailBody)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-full bg-brand px-4 py-2 text-xs font-semibold text-white hover:bg-brand-2"
                    >
                      <ExternalLink size={13} />
                      Open in Gmail
                    </a>
                    <a
                      href={`mailto:${emailDraftApt.client_email}?subject=${encodeURIComponent(
                        emailSubject,
                      )}&body=${encodeURIComponent(emailBody)}`}
                      className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-4 py-2 text-xs font-semibold text-ink hover:border-brand"
                    >
                      <Mail size={13} />
                      Open Email App
                    </a>
                    <button
                      type="button"
                      onClick={() => {
                        void navigator.clipboard?.writeText(
                          `To: ${emailDraftApt.client_email}\nSubject: ${emailSubject}\n\n${emailBody}`,
                        )
                        setCopiedEmail(true)
                        setTimeout(() => setCopiedEmail(false), 2000)
                      }}
                      className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-3.5 py-2 text-xs font-semibold text-ink-dim hover:border-brand hover:text-ink"
                    >
                      <Copy size={13} />
                      {copiedEmail ? 'Copied!' : 'Copy'}
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

// ----- VA Business Operations Panel (Clients, Tasks, Invoices) -----

type OpsSubTab = 'clients' | 'tasks' | 'invoices'

export function BusinessOpsPanel({
  clients,
  tasks,
  invoices,
  onAddClient,
  onUpdateClient,
  onDeleteClient,
  onAddTask,
  onToggleTask,
  onDeleteTask,
  onAddInvoice,
  onUpdateInvoiceStatus,
  onDeleteInvoice,
}: {
  clients: ClientRow[]
  tasks: VaTaskRow[]
  invoices: InvoiceRow[]
  onAddClient: (c: Omit<ClientRow, 'id' | 'created_at'>) => Promise<void>
  onUpdateClient: (
    id: string,
    patch: Partial<Pick<ClientRow, 'status' | 'rate' | 'notes' | 'company' | 'email'>>,
  ) => Promise<void>
  onDeleteClient: (id: string) => Promise<void>
  onAddTask: (t: Omit<VaTaskRow, 'id' | 'created_at'>) => Promise<void>
  onToggleTask: (id: string, completed: boolean) => Promise<void>
  onDeleteTask: (id: string) => Promise<void>
  onAddInvoice: (inv: Omit<InvoiceRow, 'id' | 'created_at'>) => Promise<void>
  onUpdateInvoiceStatus: (id: string, status: InvoiceRow['status']) => Promise<void>
  onDeleteInvoice: (id: string) => Promise<void>
}) {
  const [subTab, setSubTab] = useState<OpsSubTab>('clients')

  // Client form & detail modal state
  const [cName, setCName] = useState('')
  const [cCompany, setCCompany] = useState('')
  const [cEmail, setCEmail] = useState('')
  const [cRate, setCRate] = useState('')
  const [selectedClient, setSelectedClient] = useState<ClientRow | null>(null)
  const [clientNotesDraft, setClientNotesDraft] = useState('')
  const [clientRateDraft, setClientRateDraft] = useState('')
  const [savingClient, setSavingClient] = useState(false)

  // Task form state
  const [tTitle, setTTitle] = useState('')
  const [tClient, setTClient] = useState('')
  const [tPriority, setTPriority] = useState<VaTaskRow['priority']>('medium')
  const [tDue, setTDue] = useState('')

  // Invoice form state
  const [iNum, setINum] = useState(`INV-${new Date().getFullYear()}-001`)
  const [iClient, setIClient] = useState('')
  const [iDesc, setIDesc] = useState('')
  const [iAmount, setIAmount] = useState('')
  const [iDue, setIDue] = useState('')

  const field =
    'w-full rounded-xl border border-line bg-bg px-3.5 py-2 text-sm text-ink outline-none focus:border-brand focus:ring-2 focus:ring-brand/15'

  const paidTotal = invoices
    .filter((i) => i.status === 'paid')
    .reduce((sum, i) => sum + Number(i.amount || 0), 0)

  return (
    <div className="flex flex-col gap-6">
      {/* Sub-tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-surface p-4">
        <div className="flex flex-wrap gap-2">
          {[
            { id: 'clients' as const, label: `Clients (${clients.length})`, icon: Users },
            { id: 'tasks' as const, label: `Tasks (${tasks.filter((t) => !t.completed).length} open)`, icon: CheckSquare },
            { id: 'invoices' as const, label: `Invoices (${invoices.length})`, icon: DollarSign },
          ].map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setSubTab(id)}
              className={`inline-flex items-center gap-1.5 rounded-full border px-4 py-1.5 text-xs font-semibold transition-all ${
                subTab === id
                  ? 'border-brand bg-brand text-white'
                  : 'border-line bg-bg text-ink-dim hover:border-brand hover:text-ink'
              }`}
            >
              <Icon size={13} />
              {label}
            </button>
          ))}
        </div>

        <span className="rounded-full bg-emerald-500/15 px-3 py-1 font-mono text-xs font-semibold text-emerald-500">
          Paid Revenue: ${paidTotal.toLocaleString()}
        </span>
      </div>

      {/* CLIENTS */}
      {subTab === 'clients' && (
        <div className="flex flex-col gap-5">
          <form
            onSubmit={async (e) => {
              e.preventDefault()
              if (!cName.trim()) return
              await onAddClient({
                name: cName.trim(),
                company: cCompany.trim(),
                email: cEmail.trim(),
                rate: cRate.trim(),
                status: 'active',
                notes: '',
              })
              setCName('')
              setCCompany('')
              setCEmail('')
              setCRate('')
            }}
            className="grid gap-3 rounded-2xl border border-line bg-surface p-5 sm:grid-cols-5"
          >
            <input
              type="text"
              required
              placeholder="Client Name"
              value={cName}
              onChange={(e) => setCName(e.target.value)}
              className={field}
            />
            <input
              type="text"
              placeholder="Company"
              value={cCompany}
              onChange={(e) => setCCompany(e.target.value)}
              className={field}
            />
            <input
              type="email"
              placeholder="Email"
              value={cEmail}
              onChange={(e) => setCEmail(e.target.value)}
              className={field}
            />
            <input
              type="text"
              placeholder="Rate (e.g. $15/hr)"
              value={cRate}
              onChange={(e) => setCRate(e.target.value)}
              className={field}
            />
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-brand px-4 py-2 text-xs font-semibold text-white hover:bg-brand-2"
            >
              <Plus size={14} /> Add Client
            </button>
          </form>

          <div className="rounded-2xl border border-line bg-surface p-5">
            {clients.length === 0 ? (
              <p className="py-8 text-center text-sm text-ink-dim">No clients added yet.</p>
            ) : (
              <div className="divide-y divide-line">
                {clients.map((c) => (
                  <div key={c.id} className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0">
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedClient(c)
                        setClientNotesDraft(c.notes || '')
                        setClientRateDraft(c.rate || '')
                      }}
                      className="min-w-0 flex-1 text-left transition-opacity hover:opacity-80"
                    >
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="text-sm font-semibold text-ink">
                          {c.name}{' '}
                          {c.company && <span className="font-normal text-ink-dim">· {c.company}</span>}
                        </p>
                        <span
                          className={`rounded-full px-2 py-0.5 text-[10px] font-semibold capitalize ${
                            c.status === 'active'
                              ? 'bg-emerald-500/15 text-emerald-500'
                              : c.status === 'paused'
                                ? 'bg-amber-500/15 text-amber-500'
                                : 'bg-line text-ink-dim'
                          }`}
                        >
                          {c.status}
                        </span>
                      </div>
                      <p className="text-xs text-ink-dim">
                        {c.email || 'No email'} {c.rate ? `• ${c.rate}` : ''}
                      </p>
                    </button>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedClient(c)
                          setClientNotesDraft(c.notes || '')
                          setClientRateDraft(c.rate || '')
                        }}
                        className="inline-flex items-center gap-1 rounded-full border border-line px-3 py-1 text-xs font-medium text-ink-dim transition-colors hover:border-brand hover:text-ink"
                      >
                        <Eye size={13} />
                        Details
                      </button>
                      <button
                        type="button"
                        onClick={() => void onDeleteClient(c.id)}
                        className="p-1 text-ink-dim hover:text-red-500"
                        aria-label="Delete client"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TASKS */}
      {subTab === 'tasks' && (
        <div className="flex flex-col gap-5">
          <form
            onSubmit={async (e) => {
              e.preventDefault()
              if (!tTitle.trim()) return
              await onAddTask({
                title: tTitle.trim(),
                client_name: tClient.trim(),
                priority: tPriority,
                due_date: tDue,
                completed: false,
              })
              setTTitle('')
              setTClient('')
              setTDue('')
            }}
            className="grid gap-3 rounded-2xl border border-line bg-surface p-5 sm:grid-cols-5"
          >
            <input
              type="text"
              required
              placeholder="Task description"
              value={tTitle}
              onChange={(e) => setTTitle(e.target.value)}
              className={`${field} sm:col-span-2`}
            />
            <input
              type="text"
              placeholder="Client"
              value={tClient}
              onChange={(e) => setTClient(e.target.value)}
              className={field}
            />
            <div className="flex gap-2">
              <select
                value={tPriority}
                onChange={(e) => setTPriority(e.target.value as VaTaskRow['priority'])}
                className={field}
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
              <input
                type="date"
                value={tDue}
                onChange={(e) => setTDue(e.target.value)}
                className={field}
              />
            </div>
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-brand px-4 py-2 text-xs font-semibold text-white hover:bg-brand-2"
            >
              <Plus size={14} /> Add Task
            </button>
          </form>

          <div className="rounded-2xl border border-line bg-surface p-5">
            {tasks.length === 0 ? (
              <p className="py-8 text-center text-sm text-ink-dim">No tasks tracked yet.</p>
            ) : (
              <div className="divide-y divide-line">
                {tasks.map((t) => (
                  <div key={t.id} className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0">
                    <button
                      type="button"
                      onClick={() => void onToggleTask(t.id, !t.completed)}
                      className="flex items-center gap-3 text-left"
                    >
                      {t.completed ? (
                        <Check size={16} className="text-emerald-500" />
                      ) : (
                        <Square size={16} className="text-ink-dim" />
                      )}
                      <div>
                        <p className={`text-sm font-medium ${t.completed ? 'line-through text-ink-dim' : 'text-ink'}`}>
                          {t.title}
                        </p>
                        <p className="text-xs text-ink-dim">
                          {t.client_name || 'General'} · {t.priority} priority
                          {t.due_date ? ` · Due ${t.due_date}` : ''}
                        </p>
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={() => void onDeleteTask(t.id)}
                      className="text-ink-dim hover:text-red-500"
                      aria-label="Delete task"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* INVOICES */}
      {subTab === 'invoices' && (
        <div className="flex flex-col gap-5">
          <form
            onSubmit={async (e) => {
              e.preventDefault()
              if (!iClient.trim() || !iAmount) return
              await onAddInvoice({
                invoice_number: iNum.trim() || `INV-${Date.now().toString().slice(-4)}`,
                client_name: iClient.trim(),
                client_email: '',
                description: iDesc.trim() || 'Virtual Assistant Services',
                amount: Number(iAmount) || 0,
                currency: 'USD',
                due_date: iDue,
                status: 'sent',
              })
              setIClient('')
              setIDesc('')
              setIAmount('')
              setIDue('')
            }}
            className="grid gap-3 rounded-2xl border border-line bg-surface p-5 sm:grid-cols-6"
          >
            <input
              type="text"
              placeholder="Invoice #"
              value={iNum}
              onChange={(e) => setINum(e.target.value)}
              className={field}
            />
            <input
              type="text"
              required
              placeholder="Client Name"
              value={iClient}
              onChange={(e) => setIClient(e.target.value)}
              className={field}
            />
            <input
              type="text"
              placeholder="Description"
              value={iDesc}
              onChange={(e) => setIDesc(e.target.value)}
              className={field}
            />
            <input
              type="number"
              required
              min="0"
              step="0.01"
              placeholder="Amount ($)"
              value={iAmount}
              onChange={(e) => setIAmount(e.target.value)}
              className={field}
            />
            <input
              type="date"
              value={iDue}
              onChange={(e) => setIDue(e.target.value)}
              className={field}
            />
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-brand px-4 py-2 text-xs font-semibold text-white hover:bg-brand-2"
            >
              <Plus size={14} /> Create
            </button>
          </form>

          <div className="rounded-2xl border border-line bg-surface p-5">
            {invoices.length === 0 ? (
              <p className="py-8 text-center text-sm text-ink-dim">No invoices created yet.</p>
            ) : (
              <div className="divide-y divide-line">
                {invoices.map((inv) => (
                  <div key={inv.id} className="flex flex-wrap items-center justify-between gap-3 py-3 first:pt-0 last:pb-0">
                    <div>
                      <p className="text-sm font-semibold text-ink">
                        {inv.invoice_number} — {inv.client_name}
                      </p>
                      <p className="text-xs text-ink-dim">
                        {inv.description} • <span className="font-mono font-semibold text-ink">${Number(inv.amount).toLocaleString()}</span>
                        {inv.due_date ? ` • Due ${inv.due_date}` : ''}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <select
                        value={inv.status}
                        onChange={(e) =>
                          void onUpdateInvoiceStatus(inv.id, e.target.value as InvoiceRow['status'])
                        }
                        className="rounded-xl border border-line bg-bg px-3 py-1.5 text-xs font-medium text-ink outline-none focus:border-brand"
                      >
                        <option value="draft">Draft</option>
                        <option value="sent">Sent</option>
                        <option value="paid">Paid</option>
                      </select>
                      <button
                        type="button"
                        onClick={() => void onDeleteInvoice(inv.id)}
                        className="text-ink-dim hover:text-red-500"
                        aria-label="Delete invoice"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Client Details Modal */}
      {selectedClient && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-ink/50 p-4 backdrop-blur-xs"
          onClick={() => setSelectedClient(null)}
        >
          <div
            className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-line bg-surface p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4 flex items-start justify-between border-b border-line pb-3">
              <div>
                <h3 className="font-display text-lg text-ink">{selectedClient.name}</h3>
                <p className="text-xs text-ink-dim">
                  {selectedClient.company || 'Independent Client'} • Added{' '}
                  {new Date(selectedClient.created_at).toLocaleDateString()}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedClient(null)}
                aria-label="Close client details"
                className="rounded-full p-1.5 text-ink-dim hover:bg-bg hover:text-ink"
              >
                <X size={18} />
              </button>
            </div>

            {/* Client Info & Editable Status / Rate / Notes */}
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-xl border border-line bg-bg/50 p-3">
                <p className="text-[11px] font-medium text-ink-dim">Email</p>
                {selectedClient.email ? (
                  <div className="mt-1 flex items-center justify-between gap-2">
                    <span className="truncate text-xs font-medium text-ink">
                      {selectedClient.email}
                    </span>
                    <a
                      href={`https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(
                        selectedClient.email,
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="shrink-0 text-[11px] font-semibold text-brand hover:underline"
                    >
                      Email →
                    </a>
                  </div>
                ) : (
                  <p className="mt-1 text-xs text-ink-dim">No email provided</p>
                )}
              </div>

              <div className="rounded-xl border border-line bg-bg/50 p-3">
                <label className="block text-[11px] font-medium text-ink-dim">Status</label>
                <select
                  value={selectedClient.status}
                  onChange={async (e) => {
                    const nextStatus = e.target.value as ClientRow['status']
                    setSelectedClient({ ...selectedClient, status: nextStatus })
                    await onUpdateClient(selectedClient.id, { status: nextStatus })
                  }}
                  className="mt-1 w-full rounded-lg border border-line bg-surface px-2.5 py-1 text-xs font-medium text-ink outline-none focus:border-brand"
                >
                  <option value="active">Active</option>
                  <option value="paused">Paused</option>
                  <option value="completed">Completed</option>
                </select>
              </div>
            </div>

            <div className="mt-3 flex flex-col gap-3">
              <div>
                <label className="mb-1 block text-xs font-medium text-ink-dim">Rate / Retainer</label>
                <input
                  type="text"
                  value={clientRateDraft}
                  onChange={(e) => setClientRateDraft(e.target.value)}
                  placeholder="e.g. $15/hr or $1,200/mo"
                  className={field}
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-ink-dim">Client Notes</label>
                <textarea
                  rows={3}
                  value={clientNotesDraft}
                  onChange={(e) => setClientNotesDraft(e.target.value)}
                  placeholder="Preferences, tools, timezone, SOP links…"
                  className={field}
                />
              </div>
              <div className="flex justify-end">
                <button
                  type="button"
                  disabled={savingClient}
                  onClick={async () => {
                    setSavingClient(true)
                    await onUpdateClient(selectedClient.id, {
                      rate: clientRateDraft.trim(),
                      notes: clientNotesDraft.trim(),
                    })
                    setSelectedClient({
                      ...selectedClient,
                      rate: clientRateDraft.trim(),
                      notes: clientNotesDraft.trim(),
                    })
                    setSavingClient(false)
                  }}
                  className="inline-flex items-center gap-1.5 rounded-full bg-brand px-4 py-1.5 text-xs font-semibold text-white hover:bg-brand-2 disabled:opacity-60"
                >
                  <Save size={13} />
                  {savingClient ? 'Saving…' : 'Save Details'}
                </button>
              </div>
            </div>

            {/* Linked Tasks & Invoices */}
            {(() => {
              const matchName = (val: string) =>
                val.trim().toLowerCase() === selectedClient.name.trim().toLowerCase() ||
                (selectedClient.company &&
                  val.trim().toLowerCase() === selectedClient.company.trim().toLowerCase())
              const linkedTasks = tasks.filter((t) => matchName(t.client_name))
              const linkedInvoices = invoices.filter((i) => matchName(i.client_name))
              return (
                <div className="mt-5 grid gap-4 border-t border-line pt-4 sm:grid-cols-2">
                  <div>
                    <h4 className="mb-2 text-xs font-semibold uppercase tracking-wider text-ink-dim">
                      Linked Tasks ({linkedTasks.length})
                    </h4>
                    {linkedTasks.length === 0 ? (
                      <p className="text-xs text-ink-dim">No tasks linked to this client.</p>
                    ) : (
                      <ul className="flex flex-col gap-1.5">
                        {linkedTasks.map((t) => (
                          <li key={t.id} className="text-xs text-ink">
                            <span className={t.completed ? 'line-through text-ink-dim' : ''}>
                              • {t.title}
                            </span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                  <div>
                    <h4 className="mb-2 text-xs font-semibold uppercase tracking-wider text-ink-dim">
                      Linked Invoices ({linkedInvoices.length})
                    </h4>
                    {linkedInvoices.length === 0 ? (
                      <p className="text-xs text-ink-dim">No invoices linked to this client.</p>
                    ) : (
                      <ul className="flex flex-col gap-1.5">
                        {linkedInvoices.map((inv) => (
                          <li key={inv.id} className="flex items-center justify-between text-xs text-ink">
                            <span>{inv.invoice_number}</span>
                            <span className="font-mono">
                              ${Number(inv.amount).toLocaleString()} ({inv.status})
                            </span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </div>
              )
            })()}
          </div>
        </div>
      )}
    </div>
  )
}

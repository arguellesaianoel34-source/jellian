import { useState, type FormEvent } from 'react'
import {
  Calendar,
  Check,
  CheckSquare,
  Clock,
  DollarSign,
  Plus,
  Save,
  Square,
  Trash2,
  Users,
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

      {/* Consultation Requests List */}
      <section className="rounded-2xl border border-line bg-surface p-6">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h3 className="font-display text-lg text-ink">Consultation Bookings</h3>
            <p className="text-xs text-ink-dim">{appointments.length} total request(s)</p>
          </div>
        </div>

        {appointments.length === 0 ? (
          <p className="rounded-xl border border-dashed border-line py-10 text-center text-sm text-ink-dim">
            No consultation requests yet.
          </p>
        ) : (
          <div className="flex flex-col divide-y divide-line">
            {appointments.map((apt) => (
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
                    <span className="inline-flex items-center gap-1">
                      <Calendar size={12} className="text-brand" />
                      {apt.preferred_date}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Clock size={12} className="text-brand" />
                      {apt.preferred_time} ({apt.timezone})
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
  onDeleteClient: (id: string) => Promise<void>
  onAddTask: (t: Omit<VaTaskRow, 'id' | 'created_at'>) => Promise<void>
  onToggleTask: (id: string, completed: boolean) => Promise<void>
  onDeleteTask: (id: string) => Promise<void>
  onAddInvoice: (inv: Omit<InvoiceRow, 'id' | 'created_at'>) => Promise<void>
  onUpdateInvoiceStatus: (id: string, status: InvoiceRow['status']) => Promise<void>
  onDeleteInvoice: (id: string) => Promise<void>
}) {
  const [subTab, setSubTab] = useState<OpsSubTab>('clients')

  // Client form state
  const [cName, setCName] = useState('')
  const [cCompany, setCCompany] = useState('')
  const [cEmail, setCEmail] = useState('')
  const [cRate, setCRate] = useState('')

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
                    <div>
                      <p className="text-sm font-semibold text-ink">
                        {c.name}{' '}
                        {c.company && <span className="font-normal text-ink-dim">· {c.company}</span>}
                      </p>
                      <p className="text-xs text-ink-dim">
                        {c.email || 'No email'} {c.rate ? `• ${c.rate}` : ''}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => void onDeleteClient(c.id)}
                      className="text-ink-dim hover:text-red-500"
                      aria-label="Delete client"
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
    </div>
  )
}

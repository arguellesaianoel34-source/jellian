import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from 'react'
import type { Session } from '@supabase/supabase-js'
import { AnimatePresence, motion } from 'framer-motion'
import {
  Activity,
  ArrowRight,
  Bell,
  Bot,
  Briefcase,
  Calendar,
  Check,
  CheckCheck,
  ChevronDown,
  Copy,
  Cpu,
  Database,
  EyeOff,
  FileEdit,
  GitBranch,
  Globe,
  HardDrive,
  Inbox,
  KeyRound,
  Layers,
  LayoutDashboard,
  LogOut,
  Mail,
  MailOpen,
  MapPin,
  Menu,
  MessageSquare,
  Monitor,
  Plus,
  RefreshCw,
  Reply,
  RotateCcw,
  Save,
  Search,
  Send,
  Smartphone,
  Star,
  Trash2,
  Wifi,
  X,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import {
  supabase,
  type AppointmentRow,
  type ChatLogRow,
  type ClientRow,
  type InvoiceRow,
  type MessageRow,
  type ReviewRow,
  type VaTaskRow,
} from '../lib/supabase'
import {
  defaultChatAutomation,
  defaultEditableProfile,
  defaultPortfolioCMS,
  setCachedChatAutomation,
  setCachedPortfolioCMS,
  setCachedProfile,
  type AvailabilitySettings,
  type ChatAutomationRule,
  type EditableChatAutomation,
  type EditablePortfolioCMS,
  type EditableProfile,
} from '../lib/useSiteContent'
import { profile } from '../data/content'
import { LiveClock } from '../components/LiveClock'
import { AppointmentsPanel, BusinessOpsPanel } from './BusinessPanels'
import { PortfolioCmsPanel } from './CmsPanels'

type Tab =
  | 'dashboard'
  | 'reviews'
  | 'messages'
  | 'appointments'
  | 'content'
  | 'cms'
  | 'business'
  | 'automation'
  | 'chatlogs'
  | 'trash'
  | 'account'
type ReviewFilter = 'all' | 'pending' | 'approved'
type MessageFilter = 'all' | 'unread' | 'read'

function formatDate(iso: string): string {
  return new Date(iso).toLocaleString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export function AdminDashboard({ session }: { session: Session }) {
  const [tab, setTab] = useState<Tab>('dashboard')
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [reviews, setReviews] = useState<ReviewRow[]>([])
  const [messages, setMessages] = useState<MessageRow[]>([])
  const [siteProfile, setSiteProfile] = useState<EditableProfile>(defaultEditableProfile)
  const [chatAutomation, setChatAutomation] =
    useState<EditableChatAutomation>(defaultChatAutomation)
  const [portfolioCMS, setPortfolioCMS] = useState<EditablePortfolioCMS>(defaultPortfolioCMS)
  const [appointments, setAppointments] = useState<AppointmentRow[]>([])
  const [clients, setClients] = useState<ClientRow[]>([])
  const [vaTasks, setVaTasks] = useState<VaTaskRow[]>([])
  const [invoices, setInvoices] = useState<InvoiceRow[]>([])
  const [chatLogs, setChatLogs] = useState<ChatLogRow[]>([])
  const [chatLogsSupabaseError, setChatLogsSupabaseError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)

  const load = useCallback(async (silent = false) => {
    if (!supabase) return
    if (!silent) setLoading(true)
    const [rv, ms, sc, ca, pcms, cl, appts, clts, tsks, invs] = await Promise.all([
      supabase.from('reviews').select('*').order('created_at', { ascending: false }),
      supabase.from('messages').select('*').order('created_at', { ascending: false }),
      supabase.from('site_content').select('value').eq('key', 'profile').maybeSingle(),
      supabase.from('site_content').select('value').eq('key', 'chat_automation').maybeSingle(),
      supabase.from('site_content').select('value').eq('key', 'portfolio_cms').maybeSingle(),
      supabase
        .from('chat_logs')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(100),
      supabase.from('appointments').select('*').order('created_at', { ascending: false }),
      supabase.from('clients').select('*').order('created_at', { ascending: false }),
      supabase.from('va_tasks').select('*').order('created_at', { ascending: false }),
      supabase.from('invoices').select('*').order('created_at', { ascending: false }),
    ])
    if (rv.data) setReviews(rv.data)
    if (ms.data) setMessages(ms.data)

    const supaLogs = (cl.data as ChatLogRow[]) || []
    if (cl.error) {
      console.warn('Supabase chat_logs query notice:', cl.error.message)
      setChatLogsSupabaseError(cl.error.message)
    } else {
      setChatLogsSupabaseError(null)
    }

    let localLogs: ChatLogRow[] = []
    try {
      const raw = window.localStorage.getItem('portfolio_chat_logs_v1')
      if (raw) localLogs = JSON.parse(raw)
    } catch {
      // ignore
    }

    // Merge Supabase and local backup logs (deduplicating by session and timestamp/message)
    const combined = [...supaLogs]
    const seen = new Set(supaLogs.map((l) => `${l.session_id}_${l.visitor_message}_${l.created_at}`))
    for (const loc of localLogs) {
      const key = `${loc.session_id}_${loc.visitor_message}_${loc.created_at}`
      if (!seen.has(key)) {
        combined.push(loc)
        seen.add(key)
      }
    }
    combined.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
    setChatLogs(combined)

    if (sc.data?.value && typeof sc.data.value === 'object') {
      const merged = { ...defaultEditableProfile, ...(sc.data.value as Partial<EditableProfile>) }
      setSiteProfile(merged)
      setCachedProfile(merged)
    }
    if (ca.data?.value && typeof ca.data.value === 'object') {
      const mergedAuto = {
        ...defaultChatAutomation,
        ...(ca.data.value as Partial<EditableChatAutomation>),
      }
      setChatAutomation(mergedAuto)
      setCachedChatAutomation(mergedAuto)
    }
    if (pcms.data?.value && typeof pcms.data.value === 'object') {
      const mergedCms = {
        ...defaultPortfolioCMS,
        ...(pcms.data.value as Partial<EditablePortfolioCMS>),
      }
      setPortfolioCMS(mergedCms)
      setCachedPortfolioCMS(mergedCms)
    }
    if (appts.data) {
      setAppointments(appts.data as AppointmentRow[])
    } else {
      try {
        const raw = window.localStorage.getItem('portfolio_appointments_v1')
        if (raw) setAppointments(JSON.parse(raw))
      } catch {}
    }
    if (clts.data) {
      setClients(clts.data as ClientRow[])
    } else {
      try {
        const raw = window.localStorage.getItem('portfolio_clients_v1')
        if (raw) setClients(JSON.parse(raw))
      } catch {}
    }
    if (tsks.data) {
      setVaTasks(tsks.data as VaTaskRow[])
    } else {
      try {
        const raw = window.localStorage.getItem('portfolio_tasks_v1')
        if (raw) setVaTasks(JSON.parse(raw))
      } catch {}
    }
    if (invs.data) {
      setInvoices(invs.data as InvoiceRow[])
    } else {
      try {
        const raw = window.localStorage.getItem('portfolio_invoices_v1')
        if (raw) setInvoices(JSON.parse(raw))
      } catch {}
    }
    if (!silent) setLoading(false)
  }, [])

  useEffect(() => {
    void load(false)
  }, [load])

  // Real-time sync: Supabase Realtime + same-browser storage events + silent 5s fallback poll
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === 'portfolio_chat_logs_v1') void load(true)
    }
    window.addEventListener('storage', onStorage)

    const client = supabase
    const channel = client
      ? client
          .channel('admin-realtime')
          .on(
            'postgres_changes',
            { event: '*', schema: 'public', table: 'chat_logs' },
            () => void load(true),
          )
          .on(
            'postgres_changes',
            { event: '*', schema: 'public', table: 'messages' },
            () => void load(true),
          )
          .on(
            'postgres_changes',
            { event: '*', schema: 'public', table: 'reviews' },
            () => void load(true),
          )
          .subscribe()
      : null

    const timer = window.setInterval(() => {
      if (document.visibilityState === 'visible') void load(true)
    }, 5000)

    return () => {
      window.removeEventListener('storage', onStorage)
      window.clearInterval(timer)
      if (client && channel) void client.removeChannel(channel)
    }
  }, [load])

  // ----- Soft-delete / Trash helpers -----
  type TrashTable =
    | 'reviews'
    | 'messages'
    | 'chat_logs'
    | 'appointments'
    | 'clients'
    | 'va_tasks'
    | 'invoices'

  const applyTableTrashAction = async (
    table: TrashTable,
    id: string,
    mode: 'soft_delete' | 'restore' | 'permanent_delete',
  ) => {
    const deletedAt = mode === 'soft_delete' ? new Date().toISOString() : null
    const mutateList = <T extends { id: string; deleted_at?: string | null }>(list: T[]): T[] =>
      mode === 'permanent_delete'
        ? list.filter((item) => item.id !== id)
        : list.map((item) => (item.id === id ? { ...item, deleted_at: deletedAt } : item))

    const saveCache = (key: string, next: unknown) => {
      try {
        window.localStorage.setItem(key, JSON.stringify(next))
      } catch {}
    }

    if (table === 'reviews') {
      setReviews((prev) => mutateList(prev))
    } else if (table === 'messages') {
      setMessages((prev) => mutateList(prev))
    } else if (table === 'chat_logs') {
      setChatLogs((prev) => {
        const next = mutateList(prev)
        saveCache('portfolio_chat_logs_v1', next.slice(0, 200))
        return next
      })
    } else if (table === 'appointments') {
      setAppointments((prev) => {
        const next = mutateList(prev)
        saveCache('portfolio_appointments_v1', next)
        return next
      })
    } else if (table === 'clients') {
      setClients((prev) => {
        const next = mutateList(prev)
        saveCache('portfolio_clients_v1', next)
        return next
      })
    } else if (table === 'va_tasks') {
      setVaTasks((prev) => {
        const next = mutateList(prev)
        saveCache('portfolio_tasks_v1', next)
        return next
      })
    } else if (table === 'invoices') {
      setInvoices((prev) => {
        const next = mutateList(prev)
        saveCache('portfolio_invoices_v1', next)
        return next
      })
    }

    if (!supabase || id.startsWith('local-')) return
    try {
      if (mode === 'permanent_delete') {
        await supabase.from(table).delete().eq('id', id)
      } else {
        await supabase.from(table).update({ deleted_at: deletedAt }).eq('id', id)
      }
    } catch (err) {
      console.warn(`Trash action (${mode}) on ${table} failed:`, err)
    }
  }

  const emptyTrash = async () => {
    const trashByTable: Record<TrashTable, string[]> = {
      reviews: reviews.filter((r) => r.deleted_at).map((r) => r.id),
      messages: messages.filter((m) => m.deleted_at).map((m) => m.id),
      chat_logs: chatLogs.filter((c) => c.deleted_at).map((c) => c.id),
      appointments: appointments.filter((a) => a.deleted_at).map((a) => a.id),
      clients: clients.filter((c) => c.deleted_at).map((c) => c.id),
      va_tasks: vaTasks.filter((t) => t.deleted_at).map((t) => t.id),
      invoices: invoices.filter((i) => i.deleted_at).map((i) => i.id),
    }

    const saveCache = (key: string, next: unknown) => {
      try {
        window.localStorage.setItem(key, JSON.stringify(next))
      } catch {}
    }

    setReviews((prev) => prev.filter((r) => !r.deleted_at))
    setMessages((prev) => prev.filter((m) => !m.deleted_at))
    setChatLogs((prev) => {
      const next = prev.filter((c) => !c.deleted_at)
      saveCache('portfolio_chat_logs_v1', next.slice(0, 200))
      return next
    })
    setAppointments((prev) => {
      const next = prev.filter((a) => !a.deleted_at)
      saveCache('portfolio_appointments_v1', next)
      return next
    })
    setClients((prev) => {
      const next = prev.filter((c) => !c.deleted_at)
      saveCache('portfolio_clients_v1', next)
      return next
    })
    setVaTasks((prev) => {
      const next = prev.filter((t) => !t.deleted_at)
      saveCache('portfolio_tasks_v1', next)
      return next
    })
    setInvoices((prev) => {
      const next = prev.filter((i) => !i.deleted_at)
      saveCache('portfolio_invoices_v1', next)
      return next
    })

    if (!supabase) return
    const client = supabase
    await Promise.all(
      (Object.keys(trashByTable) as TrashTable[]).map(async (table) => {
        const remoteIds = trashByTable[table].filter((id) => !id.startsWith('local-'))
        if (remoteIds.length === 0) return
        try {
          await client.from(table).delete().in('id', remoteIds)
        } catch (err) {
          console.warn(`Empty trash failed for ${table}:`, err)
        }
      }),
    )
  }

  // ----- Review actions -----
  const setApproved = async (id: string, approved: boolean) => {
    if (!supabase) return
    setReviews((rs) => rs.map((r) => (r.id === id ? { ...r, approved } : r)))
    const { error } = await supabase.from('reviews').update({ approved }).eq('id', id)
    if (error) load()
  }
  const deleteReview = async (id: string) => {
    await applyTableTrashAction('reviews', id, 'soft_delete')
  }

  // ----- Message actions -----
  const setRead = async (id: string, read: boolean) => {
    if (!supabase) return
    setMessages((ms) => ms.map((m) => (m.id === id ? { ...m, read } : m)))
    const { error } = await supabase.from('messages').update({ read }).eq('id', id)
    if (error) load()
  }
  const markAllRead = async () => {
    if (!supabase) return
    const unreadIds = activeMessages.filter((m) => !m.read).map((m) => m.id)
    if (unreadIds.length === 0) return
    setMessages((ms) => ms.map((m) => (!m.deleted_at ? { ...m, read: true } : m)))
    const { error } = await supabase.from('messages').update({ read: true }).in('id', unreadIds)
    if (error) load()
  }
  const deleteMessage = async (id: string) => {
    await applyTableTrashAction('messages', id, 'soft_delete')
  }

  // ----- Site content save -----
  const saveProfile = async (next: EditableProfile): Promise<boolean> => {
    if (!supabase) return false
    const { error } = await supabase.from('site_content').upsert(
      {
        key: 'profile',
        value: next,
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'key' },
    )
    if (error) return false
    setSiteProfile(next)
    setCachedProfile(next)
    return true
  }

  const saveChatAutomation = async (next: EditableChatAutomation): Promise<boolean> => {
    if (!supabase) return false
    const { error } = await supabase.from('site_content').upsert(
      {
        key: 'chat_automation',
        value: next,
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'key' },
    )
    if (error) return false
    setChatAutomation(next)
    setCachedChatAutomation(next)
    return true
  }

  const savePortfolioCMS = async (next: EditablePortfolioCMS): Promise<void> => {
    setPortfolioCMS(next)
    setCachedPortfolioCMS(next)
    if (!supabase) return
    await supabase.from('site_content').upsert(
      {
        key: 'portfolio_cms',
        value: next,
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'key' },
    )
  }

  const signOut = async () => {
    await supabase?.auth.signOut()
  }

  const activeReviews = useMemo(() => reviews.filter((r) => !r.deleted_at), [reviews])
  const activeMessages = useMemo(() => messages.filter((m) => !m.deleted_at), [messages])
  const activeChatLogs = useMemo(() => chatLogs.filter((c) => !c.deleted_at), [chatLogs])
  const activeAppointments = useMemo(() => appointments.filter((a) => !a.deleted_at), [appointments])
  const activeClients = useMemo(() => clients.filter((c) => !c.deleted_at), [clients])
  const activeTasks = useMemo(() => vaTasks.filter((t) => !t.deleted_at), [vaTasks])
  const activeInvoices = useMemo(() => invoices.filter((i) => !i.deleted_at), [invoices])

  const trashedItems = useMemo(() => {
    const items: Array<{
      table: 'reviews' | 'messages' | 'chat_logs' | 'appointments' | 'clients' | 'va_tasks' | 'invoices'
      kindLabel: string
      id: string
      title: string
      subtitle: string
      deletedAt: string
    }> = []
    reviews.filter((r) => r.deleted_at).forEach((r) =>
      items.push({ table: 'reviews', kindLabel: 'Review', id: r.id, title: `${r.name} (${r.rating}★)`, subtitle: r.comment, deletedAt: r.deleted_at! }),
    )
    messages.filter((m) => m.deleted_at).forEach((m) =>
      items.push({ table: 'messages', kindLabel: 'Message', id: m.id, title: `${m.name} (${m.email})`, subtitle: m.message, deletedAt: m.deleted_at! }),
    )
    chatLogs.filter((c) => c.deleted_at).forEach((c) =>
      items.push({ table: 'chat_logs', kindLabel: 'Chat Log', id: c.id, title: `Session ${c.session_id.slice(-8)}`, subtitle: c.visitor_message || c.bot_reply, deletedAt: c.deleted_at! }),
    )
    appointments.filter((a) => a.deleted_at).forEach((a) =>
      items.push({ table: 'appointments', kindLabel: 'Booking', id: a.id, title: `${a.client_name} · ${a.preferred_date}`, subtitle: a.preferred_time, deletedAt: a.deleted_at! }),
    )
    clients.filter((c) => c.deleted_at).forEach((c) =>
      items.push({ table: 'clients', kindLabel: 'Client', id: c.id, title: c.name, subtitle: c.company || c.email, deletedAt: c.deleted_at! }),
    )
    vaTasks.filter((t) => t.deleted_at).forEach((t) =>
      items.push({ table: 'va_tasks', kindLabel: 'Task', id: t.id, title: t.title, subtitle: t.client_name || t.priority, deletedAt: t.deleted_at! }),
    )
    invoices.filter((i) => i.deleted_at).forEach((i) =>
      items.push({ table: 'invoices', kindLabel: 'Invoice', id: i.id, title: `${i.invoice_number} — ${i.client_name}`, subtitle: `$${Number(i.amount).toLocaleString()}`, deletedAt: i.deleted_at! }),
    )
    return items.sort((a, b) => new Date(b.deletedAt).getTime() - new Date(a.deletedAt).getTime())
  }, [reviews, messages, chatLogs, appointments, clients, vaTasks, invoices])

  const pendingReviews = activeReviews.filter((r) => !r.approved).length
  const unreadMessages = activeMessages.filter((m) => !m.read).length
  const pendingAppointments = activeAppointments.filter((a) => a.status === 'pending').length

  const [notifOpen, setNotifOpen] = useState(false)
  const notifRef = useRef<HTMLDivElement | null>(null)
  const [seenNotifIds, setSeenNotifIds] = useState<string[]>(() => {
    try {
      const raw = window.localStorage.getItem('admin_seen_notifs_v1')
      return raw ? (JSON.parse(raw) as string[]) : []
    } catch {
      return []
    }
  })

  useEffect(() => {
    if (!notifOpen) return
    const onDown = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotifOpen(false)
      }
    }
    window.addEventListener('mousedown', onDown)
    return () => window.removeEventListener('mousedown', onDown)
  }, [notifOpen])

  const notifications = useMemo(() => {
    const list: Array<{
      id: string
      title: string
      detail: string
      time: string
      tab: Tab
      kind: 'message' | 'review' | 'appointment' | 'chat'
    }> = []

    activeMessages
      .filter((m) => !m.read)
      .forEach((m) =>
        list.push({
          id: `msg-${m.id}`,
          title: `New message from ${m.name}`,
          detail: m.message,
          time: m.created_at,
          tab: 'messages',
          kind: 'message',
        }),
      )

    activeReviews
      .filter((r) => !r.approved)
      .forEach((r) =>
        list.push({
          id: `rev-${r.id}`,
          title: `Pending review from ${r.name} (${r.rating}★)`,
          detail: r.comment,
          time: r.created_at,
          tab: 'reviews',
          kind: 'review',
        }),
      )

    activeAppointments
      .filter((a) => a.status === 'pending')
      .forEach((a) =>
        list.push({
          id: `apt-${a.id}`,
          title: `Booking request: ${a.client_name}`,
          detail: `${a.preferred_date} · ${a.preferred_time}`,
          time: a.created_at,
          tab: 'appointments',
          kind: 'appointment',
        }),
      )

    activeChatLogs
      .filter((c) => c.matched_rule !== 'admin_reply' && c.visitor_message)
      .slice(0, 10)
      .forEach((c) =>
        list.push({
          id: `chat-${c.id}`,
          title:
            c.matched_rule === 'live_chat'
              ? `Live chat from ${c.session_id.slice(-6)}`
              : `Visitor chat (${c.session_id.slice(-6)})`,
          detail: c.visitor_message,
          time: c.created_at,
          tab: 'chatlogs',
          kind: 'chat',
        }),
      )

    list.sort((a, b) => new Date(b.time).getTime() - new Date(a.time).getTime())
    return list.slice(0, 20)
  }, [activeMessages, activeReviews, activeAppointments, activeChatLogs])

  const seenSet = useMemo(() => new Set(seenNotifIds), [seenNotifIds])
  const unreadNotifCount = useMemo(
    () => notifications.filter((n) => !seenSet.has(n.id)).length,
    [notifications, seenSet],
  )

  const markNotifsSeen = (ids: string[]) => {
    const merged = Array.from(new Set([...seenNotifIds, ...ids])).slice(-200)
    setSeenNotifIds(merged)
    try {
      window.localStorage.setItem('admin_seen_notifs_v1', JSON.stringify(merged))
    } catch {}
  }
  const avgRating = useMemo(() => {
    const approved = activeReviews.filter((r) => r.approved)
    if (approved.length === 0) return '—'
    const sum = approved.reduce((acc, r) => acc + r.rating, 0)
    return `${(sum / approved.length).toFixed(1)} ★`
  }, [activeReviews])

  const selectTab = (next: Tab) => {
    setTab(next)
    setSidebarOpen(false)
  }

  const sectionTitle =
    tab === 'dashboard'
      ? 'Dashboard'
      : tab === 'reviews'
        ? 'Reviews'
        : tab === 'messages'
          ? 'Messages'
          : tab === 'appointments'
            ? 'Appointments & Availability'
            : tab === 'content'
              ? 'Site Content'
              : tab === 'cms'
                ? 'Portfolio CMS'
                : tab === 'business'
                  ? 'Business Operations'
                  : tab === 'automation'
                    ? 'Chat Automation'
                    : tab === 'chatlogs'
                      ? 'Chat Logs'
                      : tab === 'trash'
                        ? 'Trash & Recovery'
                        : 'Account & Security'

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between p-5">
      <div>
        <div className="mb-8 flex items-center justify-between">
          <div className="min-w-0">
            <h1 className="font-display text-xl text-ink">
              Admin<span className="text-brand">.</span>
            </h1>
            <p className="truncate text-xs text-ink-dim">{session.user.email}</p>
          </div>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close menu"
            className="rounded-full p-1.5 text-ink-dim hover:bg-bg hover:text-ink lg:hidden"
          >
            <X size={18} />
          </button>
        </div>

        <p className="mb-2 px-3 text-[11px] font-semibold uppercase tracking-wider text-ink-dim/70">
          Menu
        </p>
        <nav className="flex flex-col gap-1.5" aria-label="Admin navigation">
          <SidebarLink active={tab === 'dashboard'} onClick={() => selectTab('dashboard')}>
            <LayoutDashboard size={17} />
            <span className="flex-1 text-left">Dashboard</span>
          </SidebarLink>
          <SidebarLink active={tab === 'reviews'} onClick={() => selectTab('reviews')}>
            <Star size={17} />
            <span className="flex-1 text-left">Reviews</span>
            {pendingReviews > 0 && <Badge>{pendingReviews}</Badge>}
          </SidebarLink>
          <SidebarLink active={tab === 'messages'} onClick={() => selectTab('messages')}>
            <Inbox size={17} />
            <span className="flex-1 text-left">Messages</span>
            {unreadMessages > 0 && <Badge>{unreadMessages}</Badge>}
          </SidebarLink>
          <SidebarLink active={tab === 'appointments'} onClick={() => selectTab('appointments')}>
            <Calendar size={17} />
            <span className="flex-1 text-left">Appointments</span>
            {pendingAppointments > 0 && <Badge>{pendingAppointments}</Badge>}
          </SidebarLink>
          <SidebarLink active={tab === 'content'} onClick={() => selectTab('content')}>
            <FileEdit size={17} />
            <span className="flex-1 text-left">Site Content</span>
          </SidebarLink>
          <SidebarLink active={tab === 'cms'} onClick={() => selectTab('cms')}>
            <Layers size={17} />
            <span className="flex-1 text-left">Portfolio CMS</span>
          </SidebarLink>
          <SidebarLink active={tab === 'business'} onClick={() => selectTab('business')}>
            <Briefcase size={17} />
            <span className="flex-1 text-left">Business Ops</span>
          </SidebarLink>
          <SidebarLink active={tab === 'automation'} onClick={() => selectTab('automation')}>
            <Bot size={17} />
            <span className="flex-1 text-left">Automation</span>
          </SidebarLink>
          <SidebarLink active={tab === 'chatlogs'} onClick={() => selectTab('chatlogs')}>
            <MessageSquare size={17} />
            <span className="flex-1 text-left">Chat Logs</span>
            {activeChatLogs.length > 0 && <Badge>{activeChatLogs.length}</Badge>}
          </SidebarLink>
          <SidebarLink active={tab === 'trash'} onClick={() => selectTab('trash')}>
            <Trash2 size={17} />
            <span className="flex-1 text-left">Trash</span>
            {trashedItems.length > 0 && <Badge>{trashedItems.length}</Badge>}
          </SidebarLink>
          <SidebarLink active={tab === 'account'} onClick={() => selectTab('account')}>
            <KeyRound size={17} />
            <span className="flex-1 text-left">Account</span>
          </SidebarLink>
        </nav>
      </div>

      <div className="flex flex-col gap-2 border-t border-line pt-4">
        <button
          type="button"
          onClick={() => void load(false)}
          className="flex w-full items-center gap-2.5 rounded-xl border border-line px-3.5 py-2.5 text-sm font-medium text-ink-dim transition-colors hover:border-brand hover:text-ink"
        >
          <RefreshCw size={16} className={loading ? 'animate-spin' : ''} /> Refresh data
        </button>
        <Link
          to="/"
          className="flex w-full items-center gap-2.5 rounded-xl border border-line px-3.5 py-2.5 text-sm font-medium text-ink-dim transition-colors hover:border-brand hover:text-ink"
        >
          View live site
        </Link>
        <button
          type="button"
          onClick={signOut}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-brand px-3.5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-brand-2"
        >
          <LogOut size={16} /> Sign out
        </button>
      </div>
    </div>
  )

  return (
    <div className="flex min-h-screen bg-bg">
      {/* Desktop sidebar */}
      <aside className="hidden w-64 shrink-0 border-r border-line bg-surface lg:sticky lg:top-0 lg:block lg:h-screen">
        {sidebarContent}
      </aside>

      {/* Mobile drawer */}
      <AnimatePresence>
        {sidebarOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSidebarOpen(false)}
              className="fixed inset-0 z-40 bg-ink/30 backdrop-blur-xs lg:hidden"
            />
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 28, stiffness: 300 }}
              className="fixed inset-y-0 left-0 z-50 w-72 border-r border-line bg-surface shadow-xl lg:hidden"
            >
              {sidebarContent}
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Main area */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Mobile top bar */}
        <header className="sticky top-0 z-10 flex items-center justify-between border-b border-line bg-surface/90 px-5 py-3.5 backdrop-blur-xl lg:hidden">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open menu"
              className="rounded-xl border border-line p-2 text-ink-dim hover:border-brand hover:text-ink"
            >
              <Menu size={18} />
            </button>
            <h1 className="font-display text-lg text-ink">
              Admin<span className="text-brand">.</span>
            </h1>
          </div>
          <button
            type="button"
            onClick={() => void load(false)}
            aria-label="Refresh"
            className="rounded-full border border-line p-2 text-ink-dim hover:border-brand hover:text-ink"
          >
            <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
          </button>
        </header>

        <main className="w-full flex-1 px-5 py-8 sm:px-8 lg:px-10">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-display text-2xl text-ink sm:text-3xl">{sectionTitle}</h2>
            <div className="flex items-center gap-2.5">
              {/* Activity Notification Bell */}
              <div className="relative" ref={notifRef}>
                <button
                  type="button"
                  onClick={() => setNotifOpen((v) => !v)}
                  aria-label="Notifications"
                  className="relative grid h-9 w-9 place-items-center rounded-full border border-line bg-surface text-ink-dim transition-colors hover:border-brand hover:text-ink"
                >
                  <Bell size={16} />
                  {unreadNotifCount > 0 && (
                    <span className="absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white">
                      {unreadNotifCount > 9 ? '9+' : unreadNotifCount}
                    </span>
                  )}
                </button>

                {notifOpen && (
                  <div className="absolute right-0 z-40 mt-2 w-80 overflow-hidden rounded-2xl border border-line bg-surface shadow-2xl sm:w-96">
                    <div className="flex items-center justify-between border-b border-line px-4 py-3">
                      <span className="text-xs font-semibold text-ink">
                        System Activity ({notifications.length})
                      </span>
                      {unreadNotifCount > 0 && (
                        <button
                          type="button"
                          onClick={() => markNotifsSeen(notifications.map((n) => n.id))}
                          className="text-[11px] font-semibold text-brand hover:underline"
                        >
                          Mark all read
                        </button>
                      )}
                    </div>

                    <div className="max-h-80 divide-y divide-line overflow-y-auto">
                      {notifications.length === 0 ? (
                        <p className="px-4 py-8 text-center text-xs text-ink-dim">
                          No recent system activity.
                        </p>
                      ) : (
                        notifications.map((n) => {
                          const isUnread = !seenSet.has(n.id)
                          return (
                            <button
                              key={n.id}
                              type="button"
                              onClick={() => {
                                markNotifsSeen([n.id])
                                setNotifOpen(false)
                                selectTab(n.tab)
                              }}
                              className={`flex w-full items-start gap-2.5 px-4 py-3 text-left transition-colors hover:bg-bg ${
                                isUnread ? 'bg-brand/5' : ''
                              }`}
                            >
                              <span
                                className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${
                                  isUnread ? 'bg-brand' : 'bg-transparent'
                                }`}
                              />
                              <div className="min-w-0 flex-1">
                                <p className="truncate text-xs font-semibold text-ink">
                                  {n.title}
                                </p>
                                <p className="mt-0.5 line-clamp-1 text-[11px] text-ink-dim">
                                  {n.detail}
                                </p>
                                <p className="mt-1 text-[10px] text-ink-dim/60">
                                  {formatDate(n.time)}
                                </p>
                              </div>
                            </button>
                          )
                        })
                      )}
                    </div>
                  </div>
                )}
              </div>

              <LiveClock />
            </div>
          </div>

          {loading ? (
            <div className="flex justify-center py-20">
              <div className="h-7 w-7 animate-spin rounded-full border-2 border-line border-t-brand" />
            </div>
          ) : tab === 'dashboard' ? (
            <DashboardPanel
              reviews={activeReviews}
              messages={activeMessages}
              chatLogs={activeChatLogs}
              pendingReviews={pendingReviews}
              unreadMessages={unreadMessages}
              avgRating={avgRating}
              activeRulesCount={chatAutomation.rules.filter((r) => r.enabled).length}
              adminEmail={session.user.email ?? ''}
              onNavigate={selectTab}
            />
          ) : tab === 'reviews' ? (
            <ReviewsPanel
              reviews={activeReviews}
              onApprove={(id) => setApproved(id, true)}
              onHide={(id) => setApproved(id, false)}
              onDelete={deleteReview}
            />
          ) : tab === 'messages' ? (
            <MessagesPanel
              messages={activeMessages}
              onToggleRead={(id, read) => setRead(id, read)}
              onMarkAllRead={markAllRead}
              onDelete={deleteMessage}
            />
          ) : tab === 'appointments' ? (
            <AppointmentsPanel
              appointments={activeAppointments}
              availability={portfolioCMS.availability}
              onUpdateStatus={async (id, status) => {
                const next = appointments.map((a) => (a.id === id ? { ...a, status } : a))
                setAppointments(next)
                try {
                  window.localStorage.setItem('portfolio_appointments_v1', JSON.stringify(next))
                } catch {}
                if (supabase && !id.startsWith('local-')) {
                  await supabase.from('appointments').update({ status }).eq('id', id)
                }
              }}
              onDelete={(id) => applyTableTrashAction('appointments', id, 'soft_delete')}
              onSaveAvailability={async (avail: AvailabilitySettings) => {
                await savePortfolioCMS({ ...portfolioCMS, availability: avail })
              }}
            />
          ) : tab === 'cms' ? (
            <PortfolioCmsPanel initial={portfolioCMS} onSave={savePortfolioCMS} />
          ) : tab === 'business' ? (
            <BusinessOpsPanel
              clients={activeClients}
              tasks={activeTasks}
              invoices={activeInvoices}
              onAddClient={async (c) => {
                let row: ClientRow = {
                  ...c,
                  id: `local-${Date.now()}`,
                  created_at: new Date().toISOString(),
                }
                if (supabase) {
                  const { data, error } = await supabase.from('clients').insert(c).select().single()
                  if (!error && data) row = data as ClientRow
                }
                const next = [row, ...clients]
                setClients(next)
                try {
                  window.localStorage.setItem('portfolio_clients_v1', JSON.stringify(next))
                } catch {}
              }}
              onUpdateClient={async (id, patch) => {
                const next = clients.map((c) => (c.id === id ? { ...c, ...patch } : c))
                setClients(next)
                try {
                  window.localStorage.setItem('portfolio_clients_v1', JSON.stringify(next))
                } catch {}
                if (supabase && !id.startsWith('local-')) {
                  await supabase.from('clients').update(patch).eq('id', id)
                }
              }}
              onDeleteClient={(id) => applyTableTrashAction('clients', id, 'soft_delete')}
              onAddTask={async (t) => {
                let row: VaTaskRow = {
                  ...t,
                  id: `local-${Date.now()}`,
                  created_at: new Date().toISOString(),
                }
                if (supabase) {
                  const { data, error } = await supabase.from('va_tasks').insert(t).select().single()
                  if (!error && data) row = data as VaTaskRow
                }
                const next = [row, ...vaTasks]
                setVaTasks(next)
                try {
                  window.localStorage.setItem('portfolio_tasks_v1', JSON.stringify(next))
                } catch {}
              }}
              onToggleTask={async (id, completed) => {
                const next = vaTasks.map((t) => (t.id === id ? { ...t, completed } : t))
                setVaTasks(next)
                try {
                  window.localStorage.setItem('portfolio_tasks_v1', JSON.stringify(next))
                } catch {}
                if (supabase && !id.startsWith('local-')) {
                  await supabase.from('va_tasks').update({ completed }).eq('id', id)
                }
              }}
              onDeleteTask={(id) => applyTableTrashAction('va_tasks', id, 'soft_delete')}
              onAddInvoice={async (inv) => {
                let row: InvoiceRow = {
                  ...inv,
                  id: `local-${Date.now()}`,
                  created_at: new Date().toISOString(),
                }
                if (supabase) {
                  const { data, error } = await supabase.from('invoices').insert(inv).select().single()
                  if (!error && data) row = data as InvoiceRow
                }
                const next = [row, ...invoices]
                setInvoices(next)
                try {
                  window.localStorage.setItem('portfolio_invoices_v1', JSON.stringify(next))
                } catch {}
              }}
              onUpdateInvoiceStatus={async (id, status) => {
                const next = invoices.map((i) => (i.id === id ? { ...i, status } : i))
                setInvoices(next)
                try {
                  window.localStorage.setItem('portfolio_invoices_v1', JSON.stringify(next))
                } catch {}
                if (supabase && !id.startsWith('local-')) {
                  await supabase.from('invoices').update({ status }).eq('id', id)
                }
              }}
              onDeleteInvoice={(id) => applyTableTrashAction('invoices', id, 'soft_delete')}
            />
          ) : tab === 'content' ? (
            <SiteContentPanel initial={siteProfile} onSave={saveProfile} />
          ) : tab === 'automation' ? (
            <AutomationPanel
              initial={chatAutomation}
              onSave={saveChatAutomation}
            />
          ) : tab === 'chatlogs' ? (
            <ChatLogsPanel
              chatLogs={activeChatLogs}
              supabaseError={chatLogsSupabaseError}
              onReply={async (sessionId, replyText) => {
                const trimmed = replyText.trim().slice(0, 2000)
                if (!trimmed) return
                const localId = `local-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`
                let savedRow: ChatLogRow = {
                  id: localId,
                  session_id: sessionId,
                  visitor_message: '',
                  bot_reply: trimmed,
                  matched_rule: 'admin_reply',
                  created_at: new Date().toISOString(),
                }
                if (supabase) {
                  try {
                    const { data, error } = await supabase
                      .from('chat_logs')
                      .insert({
                        session_id: sessionId,
                        visitor_message: '',
                        bot_reply: trimmed,
                        matched_rule: 'admin_reply',
                      })
                      .select()
                      .single()
                    if (!error && data) {
                      savedRow = data as ChatLogRow
                    }
                  } catch (err) {
                    console.warn('Could not send reply to Supabase:', err)
                  }
                }
                setChatLogs((prev) => [savedRow, ...prev])
                try {
                  const raw = window.localStorage.getItem('portfolio_chat_logs_v1')
                  const list: ChatLogRow[] = raw ? JSON.parse(raw) : []
                  list.unshift(savedRow)
                  window.localStorage.setItem('portfolio_chat_logs_v1', JSON.stringify(list.slice(0, 200)))
                } catch {}
              }}
              onDelete={(id) => applyTableTrashAction('chat_logs', id, 'soft_delete')}
              onDeleteAll={async () => {
                const deletedAt = new Date().toISOString()
                setChatLogs((prev) => {
                  const next = prev.map((c) => (c.deleted_at ? c : { ...c, deleted_at: deletedAt }))
                  try {
                    window.localStorage.setItem('portfolio_chat_logs_v1', JSON.stringify(next.slice(0, 200)))
                  } catch {}
                  return next
                })
                if (supabase) {
                  try {
                    await supabase
                      .from('chat_logs')
                      .update({ deleted_at: deletedAt })
                      .is('deleted_at', null)
                  } catch (err) {
                    console.warn('Could not soft-delete Supabase chat_logs:', err)
                  }
                }
              }}
            />
          ) : tab === 'trash' ? (
            <TrashPanel
              items={trashedItems}
              onRestore={(table, id) => applyTableTrashAction(table, id, 'restore')}
              onPermanentDelete={(table, id) =>
                applyTableTrashAction(table, id, 'permanent_delete')
              }
              onEmptyTrash={emptyTrash}
            />
          ) : (
            <AccountPanel email={session.user.email ?? ''} />
          )}
        </main>
      </div>
    </div>
  )
}

// ----- Dashboard overview & system monitoring panel -----
interface MetricSample {
  time: string
  cpu: number
  ram: number
  latency: number
}

function LiveAreaChart({
  data,
  color,
  unit,
  max,
}: {
  data: number[]
  color: string
  unit: string
  max: number
}) {
  const width = 320
  const height = 96
  const pad = 4
  const safeMax = Math.max(max, 1)
  const points = data.map((val, idx) => {
    const x = data.length <= 1 ? width / 2 : (idx / (data.length - 1)) * (width - pad * 2) + pad
    const clamped = Math.min(Math.max(val, 0), safeMax)
    const y = height - pad - (clamped / safeMax) * (height - pad * 2)
    return `${x.toFixed(1)},${y.toFixed(1)}`
  })
  const linePath = points.length > 0 ? `M ${points.join(' L ')}` : ''
  const areaPath =
    points.length > 0
      ? `M ${points[0].split(',')[0]},${height - pad} L ${points.join(' L ')} L ${points[points.length - 1].split(',')[0]},${height - pad} Z`
      : ''
  const latest = data[data.length - 1] ?? 0
  const gradId = `grad-${color.replace('#', '')}`

  return (
    <div className="relative">
      <svg viewBox={`0 0 ${width} ${height}`} className="h-24 w-full overflow-visible">
        <defs>
          <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity="0.32" />
            <stop offset="100%" stopColor={color} stopOpacity="0.02" />
          </linearGradient>
        </defs>
        {/* Subtle horizontal grid lines */}
        {[0.25, 0.5, 0.75].map((ratio) => (
          <line
            key={ratio}
            x1={pad}
            x2={width - pad}
            y1={height - pad - ratio * (height - pad * 2)}
            y2={height - pad - ratio * (height - pad * 2)}
            stroke="currentColor"
            className="text-line"
            strokeDasharray="3 3"
            strokeWidth="1"
          />
        ))}
        {areaPath && <path d={areaPath} fill={`url(#${gradId})`} />}
        {linePath && (
          <path
            d={linePath}
            fill="none"
            stroke={color}
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        )}
      </svg>
      <div className="mt-1 flex items-center justify-between text-[11px] text-ink-dim">
        <span>24-sample window</span>
        <span className="font-mono font-semibold text-ink">
          {Math.round(latest)}
          {unit}
        </span>
      </div>
    </div>
  )
}

function DashboardPanel({
  reviews,
  messages,
  chatLogs,
  pendingReviews,
  unreadMessages,
  avgRating,
  activeRulesCount,
  adminEmail,
  onNavigate,
}: {
  reviews: ReviewRow[]
  messages: MessageRow[]
  chatLogs: ChatLogRow[]
  pendingReviews: number
  unreadMessages: number
  avgRating: string
  activeRulesCount: number
  adminEmail: string
  onNavigate: (tab: Tab) => void
}) {
  const [samples, setSamples] = useState<MetricSample[]>([])
  const [dbStatus, setDbStatus] = useState<'online' | 'degraded' | 'offline'>('online')
  const [online, setOnline] = useState(() => (typeof navigator !== 'undefined' ? navigator.onLine : true))
  const [storageInfo, setStorageInfo] = useState<{ usedMB: number; quotaMB: number } | null>(null)
  const [uptimeSec, setUptimeSec] = useState(0)

  const cores = typeof navigator !== 'undefined' ? navigator.hardwareConcurrency || 4 : 4
  const deviceRamGb =
    typeof navigator !== 'undefined'
      ? (navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? null
      : null

  useEffect(() => {
    const onOnline = () => setOnline(true)
    const onOffline = () => setOnline(false)
    window.addEventListener('online', onOnline)
    window.addEventListener('offline', onOffline)

    if (navigator.storage?.estimate) {
      void navigator.storage.estimate().then((est) => {
        if (est.usage != null && est.quota != null) {
          setStorageInfo({
            usedMB: +(est.usage / (1024 * 1024)).toFixed(2),
            quotaMB: Math.round(est.quota / (1024 * 1024)),
          })
        }
      })
    }

    const measureSample = async () => {
      // 1. Measure main-thread event-loop responsiveness (CPU load proxy)
      const t0 = performance.now()
      await new Promise((r) => setTimeout(r, 40))
      const lag = Math.max(0, performance.now() - t0 - 40)
      const cpuPct = Math.min(98, Math.max(4, Math.round(6 + lag * 2.5)))

      // 2. Measure JS heap / RAM usage if exposed by browser
      const perfMem = (
        performance as Performance & {
          memory?: { usedJSHeapSize: number; jsHeapSizeLimit: number }
        }
      ).memory
      const ramPct = perfMem
        ? Math.min(99, Math.round((perfMem.usedJSHeapSize / perfMem.jsHeapSizeLimit) * 100))
        : 24

      // 3. Measure live Supabase API latency
      let latencyMs = 0
      if (supabase && navigator.onLine) {
        const s0 = performance.now()
        try {
          const { error } = await supabase.from('site_content').select('key').limit(1)
          latencyMs = Math.round(performance.now() - s0)
          setDbStatus(error ? 'degraded' : latencyMs > 1200 ? 'degraded' : 'online')
        } catch {
          latencyMs = 0
          setDbStatus('offline')
        }
      } else {
        setDbStatus('offline')
      }

      const label = new Date().toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      })
      setSamples((prev) => [...prev.slice(-23), { time: label, cpu: cpuPct, ram: ramPct, latency: latencyMs }])
    }

    void measureSample()
    const sampleTimer = window.setInterval(() => {
      if (document.visibilityState === 'visible') void measureSample()
    }, 2500)
    const uptimeTimer = window.setInterval(() => setUptimeSec((s) => s + 1), 1000)

    return () => {
      window.removeEventListener('online', onOnline)
      window.removeEventListener('offline', onOffline)
      window.clearInterval(sampleTimer)
      window.clearInterval(uptimeTimer)
    }
  }, [])

  const latest = samples[samples.length - 1] ?? { time: '--:--', cpu: 0, ram: 0, latency: 0 }
  const uniqueSessions = useMemo(() => new Set(chatLogs.map((l) => l.session_id)).size, [chatLogs])
  const adminRepliesCount = useMemo(
    () => chatLogs.filter((l) => l.matched_rule === 'admin_reply').length,
    [chatLogs],
  )
  const autoRepliesCount = useMemo(
    () => chatLogs.filter((l) => l.matched_rule !== 'admin_reply' && l.matched_rule !== 'live_chat').length,
    [chatLogs],
  )

  const formatUptime = (sec: number) => {
    const m = Math.floor(sec / 60)
    const s = sec % 60
    return `${m}m ${s.toString().padStart(2, '0')}s`
  }

  return (
    <div className="flex flex-col gap-6">
      {/* Top Stats */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-5">
        <StatCard label="Total reviews" value={reviews.length} />
        <StatCard label="Pending review" value={pendingReviews} accent={pendingReviews > 0} />
        <StatCard label="Avg. rating" value={avgRating} />
        <StatCard label="Messages" value={messages.length} accent={unreadMessages > 0} />
        <StatCard label="Chat sessions" value={uniqueSessions} />
      </div>

      {/* Live System Status Banner */}
      <section className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-line bg-surface px-6 py-4">
        <div className="flex items-center gap-3">
          <span
            className={`h-3 w-3 rounded-full ${
              dbStatus === 'online'
                ? 'bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.6)]'
                : dbStatus === 'degraded'
                  ? 'bg-amber-500'
                  : 'bg-red-500'
            }`}
          />
          <div>
            <h3 className="font-display text-base text-ink">
              System Status:{' '}
              <span className="capitalize">
                {dbStatus === 'online' ? 'All Systems Operational' : dbStatus}
              </span>
            </h3>
            <p className="text-xs text-ink-dim">
              Real-time client &amp; Supabase telemetry • Session uptime {formatUptime(uptimeSec)}
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-bg px-3 py-1 text-xs text-ink-dim">
            <Wifi size={12} className={online ? 'text-emerald-500' : 'text-red-500'} />
            {online ? 'Network Online' : 'Offline'}
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-bg px-3 py-1 text-xs text-ink-dim">
            <Database size={12} className="text-brand" />
            Ping {latest.latency} ms
          </span>
        </div>
      </section>

      {/* Real-time Monitoring Graphs */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* CPU / Main Thread Load */}
        <section className="rounded-2xl border border-line bg-surface p-5">
          <div className="mb-3 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <span className="grid h-9 w-9 place-items-center rounded-xl bg-brand/10 text-brand">
                <Cpu size={17} />
              </span>
              <div>
                <h4 className="text-sm font-semibold text-ink">CPU / Thread Load</h4>
                <p className="text-[11px] text-ink-dim">{cores} logical cores</p>
              </div>
            </div>
            <span className="font-mono text-lg font-bold text-ink">{latest.cpu}%</span>
          </div>
          <LiveAreaChart data={samples.map((s) => s.cpu)} color="#6366f1" unit="%" max={100} />
        </section>

        {/* RAM / Memory Usage */}
        <section className="rounded-2xl border border-line bg-surface p-5">
          <div className="mb-3 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <span className="grid h-9 w-9 place-items-center rounded-xl bg-emerald-500/10 text-emerald-500">
                <HardDrive size={17} />
              </span>
              <div>
                <h4 className="text-sm font-semibold text-ink">Memory / RAM</h4>
                <p className="text-[11px] text-ink-dim">
                  {deviceRamGb ? `${deviceRamGb} GB device RAM` : 'JS Heap utilization'}
                </p>
              </div>
            </div>
            <span className="font-mono text-lg font-bold text-ink">{latest.ram}%</span>
          </div>
          <LiveAreaChart data={samples.map((s) => s.ram)} color="#10b981" unit="%" max={100} />
        </section>

        {/* Supabase API Latency */}
        <section className="rounded-2xl border border-line bg-surface p-5">
          <div className="mb-3 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <span className="grid h-9 w-9 place-items-center rounded-xl bg-amber-500/10 text-amber-500">
                <Activity size={17} />
              </span>
              <div>
                <h4 className="text-sm font-semibold text-ink">API Latency</h4>
                <p className="text-[11px] text-ink-dim">Supabase round-trip</p>
              </div>
            </div>
            <span className="font-mono text-lg font-bold text-ink">{latest.latency}ms</span>
          </div>
          <LiveAreaChart
            data={samples.map((s) => s.latency)}
            color="#f59e0b"
            unit="ms"
            max={Math.max(300, ...samples.map((s) => s.latency))}
          />
        </section>
      </div>

      {/* Service Health & Activity Summary */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <section className="rounded-2xl border border-line bg-surface p-6">
          <h3 className="mb-1 font-display text-lg text-ink">Service &amp; Infrastructure Health</h3>
          <p className="mb-4 text-xs text-ink-dim">Live status of connected services and storage</p>
          <div className="flex flex-col divide-y divide-line text-sm">
            <div className="flex items-center justify-between py-3 first:pt-0">
              <span className="text-ink-dim">Supabase Database</span>
              <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-xs font-semibold text-emerald-500">
                {dbStatus === 'online' ? 'Connected' : dbStatus}
              </span>
            </div>
            <div className="flex items-center justify-between py-3">
              <span className="text-ink-dim">Admin Auth Session</span>
              <span className="truncate max-w-[220px] font-mono text-xs text-ink">{adminEmail}</span>
            </div>
            <div className="flex items-center justify-between py-3">
              <span className="text-ink-dim">Chat Automation Rules</span>
              <button
                type="button"
                onClick={() => onNavigate('automation')}
                className="text-xs font-semibold text-brand hover:underline"
              >
                {activeRulesCount} active rules →
              </button>
            </div>
            <div className="flex items-center justify-between py-3 last:pb-0">
              <span className="text-ink-dim">Browser Storage Quota</span>
              <span className="font-mono text-xs text-ink">
                {storageInfo ? `${storageInfo.usedMB} MB / ${storageInfo.quotaMB} MB` : 'Available'}
              </span>
            </div>
          </div>
        </section>

        <section className="rounded-2xl border border-line bg-surface p-6">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="font-display text-lg text-ink">Chat &amp; Inbox Telemetry</h3>
              <p className="text-xs text-ink-dim">Live breakdown across visitor channels</p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('chatlogs')}
              className="text-xs font-semibold text-brand hover:underline"
            >
              Open Chat Logs →
            </button>
          </div>
          <div className="flex flex-col gap-3.5">
            {[
              {
                label: 'Automated Chat Turns',
                count: autoRepliesCount,
                total: Math.max(chatLogs.length, 1),
                barClass: 'bg-brand',
              },
              {
                label: 'Admin Live Replies',
                count: adminRepliesCount,
                total: Math.max(chatLogs.length, 1),
                barClass: 'bg-emerald-500',
              },
              {
                label: 'Unread Contact Messages',
                count: unreadMessages,
                total: Math.max(messages.length, 1),
                barClass: 'bg-amber-500',
              },
              {
                label: 'Pending Client Reviews',
                count: pendingReviews,
                total: Math.max(reviews.length, 1),
                barClass: 'bg-sky-500',
              },
            ].map((item) => {
              const pct = Math.min(100, Math.round((item.count / item.total) * 100))
              return (
                <div key={item.label}>
                  <div className="mb-1 flex items-center justify-between text-xs">
                    <span className="text-ink-dim">{item.label}</span>
                    <span className="font-mono font-semibold text-ink">{item.count}</span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-bg">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${item.barClass}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              )
            })}
          </div>
        </section>
      </div>
    </div>
  )
}

// ----- Reviews panel -----
function ReviewsPanel({
  reviews,
  onApprove,
  onHide,
  onDelete,
}: {
  reviews: ReviewRow[]
  onApprove: (id: string) => void
  onHide: (id: string) => void
  onDelete: (id: string) => void
}) {
  const [filter, setFilter] = useState<ReviewFilter>('all')
  const [query, setQuery] = useState('')

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return reviews.filter((r) => {
      if (filter === 'pending' && r.approved) return false
      if (filter === 'approved' && !r.approved) return false
      if (!q) return true
      return r.name.toLowerCase().includes(q) || r.comment.toLowerCase().includes(q)
    })
  }, [reviews, filter, query])

  if (reviews.length === 0) return <Empty label="No reviews yet." />

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-1.5">
          {(['all', 'pending', 'approved'] as const).map((f) => (
            <FilterPill key={f} active={filter === f} onClick={() => setFilter(f)}>
              {f === 'all' ? 'All' : f === 'pending' ? 'Pending' : 'Approved'}
            </FilterPill>
          ))}
        </div>
        <SearchInput value={query} onChange={setQuery} placeholder="Search reviews…" />
      </div>

      {filtered.length === 0 ? (
        <Empty label="No matching reviews." />
      ) : (
        <div className="flex flex-col gap-3">
          <AnimatePresence initial={false}>
            {filtered.map((r) => (
              <motion.article
                key={r.id}
                layout
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, x: -12 }}
                className="rounded-2xl border border-line bg-surface p-5"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="mb-1 flex items-center gap-3">
                      <span className="font-semibold text-ink">{r.name}</span>
                      <span className="text-sm text-accent">
                        {'★'.repeat(r.rating)}
                        <span className="text-ink-dim/30">{'★'.repeat(5 - r.rating)}</span>
                      </span>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                          r.approved
                            ? 'bg-accent/15 text-accent'
                            : 'bg-brand/10 text-brand'
                        }`}
                      >
                        {r.approved ? 'Approved' : 'Pending'}
                      </span>
                    </div>
                    <p className="text-sm text-ink-dim">{r.comment}</p>
                    <p className="mt-1 text-xs text-ink-dim/70">{formatDate(r.created_at)}</p>
                  </div>
                  <div className="flex shrink-0 gap-2">
                    {!r.approved ? (
                      <IconAction title="Approve" accent onClick={() => onApprove(r.id)}>
                        <Check size={16} />
                      </IconAction>
                    ) : (
                      <IconAction title="Hide" onClick={() => onHide(r.id)}>
                        <EyeOff size={16} />
                      </IconAction>
                    )}
                    <IconAction title="Delete" danger onClick={() => onDelete(r.id)}>
                      <Trash2 size={16} />
                    </IconAction>
                  </div>
                </div>
              </motion.article>
            ))}
          </AnimatePresence>
        </div>
      )}
    </div>
  )
}

// ----- Messages panel -----
function MessagesPanel({
  messages,
  onToggleRead,
  onMarkAllRead,
  onDelete,
}: {
  messages: MessageRow[]
  onToggleRead: (id: string, read: boolean) => void
  onMarkAllRead: () => void
  onDelete: (id: string) => void
}) {
  const [filter, setFilter] = useState<MessageFilter>('all')
  const [query, setQuery] = useState('')
  const [replyingTo, setReplyingTo] = useState<string | null>(null)
  const [replyText, setReplyText] = useState('')
  const [replySent, setReplySent] = useState<string | null>(null)
  const [copiedId, setCopiedId] = useState<string | null>(null)

  const unreadCount = messages.filter((m) => !m.read).length
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return messages.filter((m) => {
      if (filter === 'unread' && m.read) return false
      if (filter === 'read' && !m.read) return false
      if (!q) return true
      return (
        m.name.toLowerCase().includes(q) ||
        m.email.toLowerCase().includes(q) ||
        m.message.toLowerCase().includes(q)
      )
    })
  }, [messages, filter, query])

  const openReply = (id: string) => {
    setReplyingTo(id)
    setReplyText('')
    setReplySent(null)
  }

  const closeReply = () => {
    setReplyingTo(null)
    setReplyText('')
  }

  const buildReplyBody = (m: MessageRow) =>
    `Hi ${m.name},\n\n${replyText.trim()}\n\n---\nBest regards,\n${profile.name}\n\n` +
    `--- Original message ---\n${m.message}`

  const finishReply = (m: MessageRow) => {
    if (!m.read) onToggleRead(m.id, true)
    setReplySent(m.id)
    setReplyingTo(null)
    setReplyText('')
  }

  const sendReply = (m: MessageRow, mode: 'gmail' | 'mailto') => {
    if (!replyText.trim()) return
    const subjectText = `Re: your message to ${profile.name}`
    const bodyText = buildReplyBody(m)

    if (mode === 'gmail') {
      const gmailUrl =
        `https://mail.google.com/mail/?view=cm&fs=1` +
        `&to=${encodeURIComponent(m.email)}` +
        `&su=${encodeURIComponent(subjectText)}` +
        `&body=${encodeURIComponent(bodyText)}`
      window.open(gmailUrl, '_blank', 'noopener,noreferrer')
    } else {
      window.location.href = `mailto:${m.email}?subject=${encodeURIComponent(subjectText)}&body=${encodeURIComponent(bodyText)}`
    }
    finishReply(m)
  }

  const copyReply = async (m: MessageRow) => {
    if (!replyText.trim() || !navigator.clipboard) return
    await navigator.clipboard.writeText(buildReplyBody(m))
    setCopiedId(m.id)
    window.setTimeout(() => setCopiedId((prev) => (prev === m.id ? null : prev)), 2000)
  }

  if (messages.length === 0) return <Empty label="No messages yet." />

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {(['all', 'unread', 'read'] as const).map((f) => (
            <FilterPill key={f} active={filter === f} onClick={() => setFilter(f)}>
              {f === 'all' ? 'All' : f === 'unread' ? 'Unread' : 'Read'}
            </FilterPill>
          ))}
          {unreadCount > 0 && (
            <button
              type="button"
              onClick={onMarkAllRead}
              className="ml-1 flex items-center gap-1.5 rounded-full border border-line px-3 py-1.5 text-xs font-semibold text-ink-dim transition-colors hover:border-brand hover:text-brand"
            >
              <CheckCheck size={14} /> Mark all read
            </button>
          )}
        </div>
        <SearchInput value={query} onChange={setQuery} placeholder="Search messages…" />
      </div>

      {filtered.length === 0 ? (
        <Empty label="No matching messages." />
      ) : (
        <div className="flex flex-col gap-3">
          <AnimatePresence initial={false}>
            {filtered.map((m) => (
              <motion.article
                key={m.id}
                layout
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, x: -12 }}
                className={`rounded-2xl border transition-colors ${
                  m.read ? 'border-line bg-surface' : 'border-brand/30 bg-surface'
                }`}
              >
                {/* Message body */}
                <div className="flex flex-wrap items-start justify-between gap-3 p-5">
                  <div className="min-w-0 flex-1">
                    <div className="mb-1 flex flex-wrap items-center gap-2">
                      <span className="font-semibold text-ink">{m.name}</span>
                      {!m.read && (
                        <span className="rounded-full bg-brand/10 px-2 py-0.5 text-xs font-medium text-brand">
                          New
                        </span>
                      )}
                      {replySent === m.id && (
                        <span className="flex items-center gap-1 rounded-full bg-accent/10 px-2 py-0.5 text-xs font-medium text-accent">
                          <Check size={11} /> Reply sent
                        </span>
                      )}
                    </div>
                    <a
                      href={`mailto:${m.email}`}
                      className="text-sm text-brand transition-colors hover:underline"
                    >
                      {m.email}
                    </a>
                    <p className="mt-2 whitespace-pre-wrap text-sm text-ink-dim">{m.message}</p>
                    <p className="mt-1 text-xs text-ink-dim/70">{formatDate(m.created_at)}</p>
                  </div>

                  {/* Action buttons */}
                  <div className="flex shrink-0 gap-2">
                    <button
                      type="button"
                      title="Reply"
                      aria-label="Reply to this message"
                      onClick={() => replyingTo === m.id ? closeReply() : openReply(m.id)}
                      className={`flex h-9 w-9 items-center justify-center rounded-full border transition-colors ${
                        replyingTo === m.id
                          ? 'border-brand bg-brand text-white'
                          : 'border-line text-ink-dim hover:border-brand hover:text-brand'
                      }`}
                    >
                      <Reply size={16} />
                    </button>
                    <IconAction
                      title={m.read ? 'Mark unread' : 'Mark read'}
                      onClick={() => onToggleRead(m.id, !m.read)}
                    >
                      {m.read ? <Mail size={16} /> : <MailOpen size={16} />}
                    </IconAction>
                    <IconAction title="Delete" danger onClick={() => onDelete(m.id)}>
                      <Trash2 size={16} />
                    </IconAction>
                  </div>
                </div>

                {/* Inline reply composer */}
                <AnimatePresence>
                  {replyingTo === m.id && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.2 }}
                      className="overflow-hidden"
                    >
                      <div className="border-t border-line bg-bg/60 px-5 py-4">
                        {/* Quoted original */}
                        <div className="mb-3 rounded-xl border-l-4 border-brand/30 bg-surface px-4 py-3">
                          <p className="mb-1 text-xs font-semibold text-ink-dim">
                            Replying to {m.name} &lt;{m.email}&gt;
                          </p>
                          <p className="line-clamp-3 text-xs text-ink-dim/70 italic">
                            {m.message}
                          </p>
                        </div>

                        {/* Reply textarea */}
                        <textarea
                          rows={4}
                          autoFocus
                          value={replyText}
                          onChange={(e) => setReplyText(e.target.value)}
                          placeholder={`Hi ${m.name},\n\nType your reply here…`}
                          className="w-full resize-none rounded-xl border border-line bg-surface px-4 py-3 text-sm text-ink outline-none transition-all focus:border-brand focus:ring-2 focus:ring-brand/15"
                        />

                        <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                          <p className="text-xs text-ink-dim">
                            Pre-fills your reply in Gmail or your default email app.
                          </p>
                          <div className="flex flex-wrap gap-2">
                            <button
                              type="button"
                              onClick={closeReply}
                              className="rounded-full border border-line px-4 py-2 text-xs font-semibold text-ink-dim transition-colors hover:border-brand hover:text-ink"
                            >
                              Cancel
                            </button>
                            <button
                              type="button"
                              onClick={() => copyReply(m)}
                              disabled={!replyText.trim()}
                              className="flex items-center gap-1.5 rounded-full border border-line px-4 py-2 text-xs font-semibold text-ink-dim transition-colors hover:border-brand hover:text-ink disabled:opacity-50"
                            >
                              {copiedId === m.id ? <Check size={13} /> : <Copy size={13} />}
                              {copiedId === m.id ? 'Copied' : 'Copy'}
                            </button>
                            <button
                              type="button"
                              onClick={() => sendReply(m, 'mailto')}
                              disabled={!replyText.trim()}
                              className="flex items-center gap-1.5 rounded-full border border-line px-4 py-2 text-xs font-semibold text-ink-dim transition-colors hover:border-brand hover:text-ink disabled:opacity-50"
                            >
                              <Mail size={13} /> Email App
                            </button>
                            <button
                              type="button"
                              onClick={() => sendReply(m, 'gmail')}
                              disabled={!replyText.trim()}
                              className="flex items-center gap-1.5 rounded-full bg-brand px-5 py-2 text-xs font-semibold text-white transition-colors hover:bg-brand-2 disabled:opacity-50"
                            >
                              <Reply size={13} /> Open in Gmail
                            </button>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.article>
            ))}
          </AnimatePresence>
        </div>
      )}
    </div>
  )
}

// ----- Site content panel -----
function SiteContentPanel({
  initial,
  onSave,
}: {
  initial: EditableProfile
  onSave: (next: EditableProfile) => Promise<boolean>
}) {
  const [form, setForm] = useState<EditableProfile>(initial)
  const [saving, setSaving] = useState(false)
  const [status, setStatus] = useState<'idle' | 'saved' | 'error'>('idle')

  useEffect(() => {
    setForm(initial)
  }, [initial])

  const update =
    (key: keyof EditableProfile) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      setStatus('idle')
      setForm((prev) => ({ ...prev, [key]: e.target.value }))
    }

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setSaving(true)
    setStatus('idle')
    const ok = await onSave(form)
    setSaving(false)
    setStatus(ok ? 'saved' : 'error')
  }

  const handleReset = () => {
    setStatus('idle')
    setForm(defaultEditableProfile)
  }

  const field =
    'w-full rounded-xl border border-line bg-bg px-4 py-2.5 text-sm text-ink outline-none transition-all focus:border-brand focus:ring-2 focus:ring-brand/15'

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl border border-line bg-surface p-6 sm:p-8"
    >
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-xl text-ink">Profile &amp; Contact Details</h2>
          <p className="text-sm text-ink-dim">
            Updates are saved to Supabase and reflected across your live portfolio.
          </p>
        </div>
        <button
          type="button"
          onClick={handleReset}
          className="flex items-center gap-1.5 rounded-full border border-line px-3.5 py-2 text-xs font-semibold text-ink-dim transition-colors hover:border-brand hover:text-ink"
        >
          <RotateCcw size={14} /> Reset to defaults
        </button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-1.5">
          <label htmlFor="sc-name" className="text-xs font-semibold uppercase tracking-wider text-ink-dim">
            Full Name
          </label>
          <input id="sc-name" className={field} value={form.name} onChange={update('name')} required />
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="sc-first" className="text-xs font-semibold uppercase tracking-wider text-ink-dim">
            Hero Highlight Name
          </label>
          <input id="sc-first" className={field} value={form.firstName} onChange={update('firstName')} required />
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="sc-role" className="text-xs font-semibold uppercase tracking-wider text-ink-dim">
            Role / Title
          </label>
          <input id="sc-role" className={field} value={form.role} onChange={update('role')} required />
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="sc-location" className="text-xs font-semibold uppercase tracking-wider text-ink-dim">
            Location
          </label>
          <input id="sc-location" className={field} value={form.location} onChange={update('location')} required />
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="sc-email" className="text-xs font-semibold uppercase tracking-wider text-ink-dim">
            Email
          </label>
          <input id="sc-email" type="email" className={field} value={form.email} onChange={update('email')} required />
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="sc-phone" className="text-xs font-semibold uppercase tracking-wider text-ink-dim">
            Phone
          </label>
          <input id="sc-phone" className={field} value={form.phone} onChange={update('phone')} required />
        </div>
        <div className="flex flex-col gap-1.5 sm:col-span-2">
          <label htmlFor="sc-summary" className="text-xs font-semibold uppercase tracking-wider text-ink-dim">
            About Me Summary
          </label>
          <textarea
            id="sc-summary"
            rows={4}
            className={field}
            value={form.summary}
            onChange={update('summary')}
            required
          />
        </div>
        <div className="flex flex-col gap-1.5 sm:col-span-2">
          <label htmlFor="sc-welcome" className="text-xs font-semibold uppercase tracking-wider text-ink-dim">
            Welcome Voice Greeting
          </label>
          <textarea
            id="sc-welcome"
            rows={2}
            className={field}
            value={form.welcomeMessage}
            onChange={update('welcomeMessage')}
            required
          />
        </div>
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-4">
        <button
          type="submit"
          disabled={saving}
          className="flex items-center gap-2 rounded-full bg-brand px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-brand-2 disabled:opacity-60"
        >
          <Save size={16} /> {saving ? 'Saving…' : 'Save Changes'}
        </button>
        {status === 'saved' && (
          <span className="text-sm font-medium text-accent">Saved to Supabase.</span>
        )}
        {status === 'error' && (
          <span className="text-sm text-red-500">
            Could not save changes. Check your Supabase connection and permissions.
          </span>
        )}
      </div>
    </form>
  )
}

// ----- n8n-inspired chat automation panel -----
function AutomationPanel({
  initial,
  onSave,
}: {
  initial: EditableChatAutomation
  onSave: (next: EditableChatAutomation) => Promise<boolean>
}) {
  const [form, setForm] = useState<EditableChatAutomation>(initial)
  const [saving, setSaving] = useState(false)
  const [status, setStatus] = useState<'idle' | 'saved' | 'error'>('idle')

  useEffect(() => {
    setForm(initial)
  }, [initial])

  const updateRule = (id: string, patch: Partial<ChatAutomationRule>) => {
    setStatus('idle')
    setForm((prev) => ({
      ...prev,
      rules: prev.rules.map((r) => (r.id === id ? { ...r, ...patch } : r)),
    }))
  }

  const addRule = () => {
    setStatus('idle')
    setForm((prev) => ({
      ...prev,
      rules: [
        ...prev.rules,
        {
          id: `rule-${Date.now()}`,
          label: 'New Topic',
          keywords: 'keyword1, keyword2',
          reply: 'Thanks for asking! Here is the automated reply for this topic.',
          openForm: false,
          enabled: true,
        },
      ],
    }))
  }

  const removeRule = (id: string) => {
    setStatus('idle')
    setForm((prev) => ({
      ...prev,
      rules: prev.rules.filter((r) => r.id !== id),
    }))
  }

  const updateText =
    (key: 'greetingMessage' | 'fallbackReply' | 'confirmationReply') =>
    (e: React.ChangeEvent<HTMLTextAreaElement>) => {
      setStatus('idle')
      setForm((prev) => ({ ...prev, [key]: e.target.value }))
    }

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setSaving(true)
    setStatus('idle')
    const ok = await onSave(form)
    setSaving(false)
    setStatus(ok ? 'saved' : 'error')
  }

  const handleReset = () => {
    setStatus('idle')
    setForm(defaultChatAutomation)
  }

  const field =
    'w-full rounded-xl border border-line bg-bg px-3.5 py-2 text-sm text-ink outline-none transition-all focus:border-brand focus:ring-2 focus:ring-brand/15'

  const activeRules = form.rules.filter((r) => r.enabled).length

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-6">
      {/* n8n-inspired workflow pipeline header */}
      <div className="rounded-2xl border border-line bg-surface p-6">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-xl text-ink">Client Chat Automation Workflow</h2>
            <p className="text-sm text-ink-dim">
              Client chat messages are routed through your Switch rules below—no external API needed.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={addRule}
              className="flex items-center gap-1.5 rounded-full bg-brand/10 px-3.5 py-2 text-xs font-semibold text-brand transition-colors hover:bg-brand hover:text-white"
            >
              <Plus size={14} /> Add Switch Rule
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="flex items-center gap-1.5 rounded-full border border-line px-3.5 py-2 text-xs font-semibold text-ink-dim transition-colors hover:border-brand hover:text-ink"
            >
              <RotateCcw size={14} /> Reset
            </button>
          </div>
        </div>

        {/* Visual node chain */}
        <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-dashed border-line bg-bg/70 p-4">
          <WorkflowNode
            icon={<MessageSquare size={15} />}
            title="On Client Chat"
            subtitle="Landing page widget"
            tone="brand"
          />
          <ArrowRight size={16} className="hidden text-ink-dim sm:block" />
          <WorkflowNode
            icon={<GitBranch size={15} />}
            title="Switch: Match Keywords"
            subtitle={`${activeRules} active branch${activeRules === 1 ? '' : 'es'}`}
          />
          <ArrowRight size={16} className="hidden text-ink-dim sm:block" />
          <WorkflowNode
            icon={<Bot size={15} />}
            title="Auto-Reply"
            subtitle="Matched branch or fallback"
          />
          <ArrowRight size={16} className="hidden text-ink-dim sm:block" />
          <WorkflowNode
            icon={<Inbox size={15} />}
            title="Save Lead to Inbox"
            subtitle="When form is triggered"
          />
        </div>
      </div>

      {/* Switch branch rules */}
      <div className="grid gap-4 lg:grid-cols-2">
        {form.rules.map((rule, index) => (
          <div
            key={rule.id}
            className={`rounded-2xl border bg-surface p-5 transition-opacity ${
              rule.enabled ? 'border-line' : 'border-line/60 opacity-65'
            }`}
          >
            <div className="mb-4 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="grid h-6 w-6 place-items-center rounded-md bg-brand/10 text-xs font-bold text-brand">
                  {index + 1}
                </span>
                <span className="text-xs font-semibold uppercase tracking-wider text-ink-dim">
                  Switch Branch
                </span>
              </div>
              <div className="flex items-center gap-2">
                <label className="flex cursor-pointer items-center gap-1.5 text-xs font-medium text-ink-dim">
                  <input
                    type="checkbox"
                    checked={rule.enabled}
                    onChange={(e) => updateRule(rule.id, { enabled: e.target.checked })}
                    className="accent-brand"
                  />
                  Active
                </label>
                {form.rules.length > 1 && (
                  <IconAction
                    title="Delete rule"
                    danger
                    onClick={() => removeRule(rule.id)}
                  >
                    <Trash2 size={14} />
                  </IconAction>
                )}
              </div>
            </div>

            <div className="flex flex-col gap-3">
              <div>
                <label className="mb-1 block text-xs font-semibold text-ink-dim">
                  Branch Label (also shown as quick chat chip)
                </label>
                <input
                  type="text"
                  className={field}
                  value={rule.label}
                  onChange={(e) => updateRule(rule.id, { label: e.target.value })}
                  placeholder="e.g. Pricing & Rates"
                  required
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-ink-dim">
                  When client chat contains any keyword (comma-separated)
                </label>
                <input
                  type="text"
                  className={field}
                  value={rule.keywords}
                  onChange={(e) => updateRule(rule.id, { keywords: e.target.value })}
                  placeholder="e.g. price, rate, cost, hire"
                  required
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-ink-dim">
                  Automated Reply
                </label>
                <textarea
                  rows={3}
                  className={field}
                  value={rule.reply}
                  onChange={(e) => updateRule(rule.id, { reply: e.target.value })}
                  required
                />
              </div>

              <label className="flex cursor-pointer items-center gap-2 pt-1 text-xs font-medium text-ink-dim">
                <input
                  type="checkbox"
                  checked={rule.openForm}
                  onChange={(e) => updateRule(rule.id, { openForm: e.target.checked })}
                  className="accent-brand"
                />
                Automatically open &ldquo;Send to Inbox&rdquo; form after this reply
              </label>
            </div>
          </div>
        ))}
      </div>

      {/* Default nodes: Greeting, Fallback, Confirmation */}
      <div className="rounded-2xl border border-line bg-surface p-6">
        <h3 className="mb-4 font-display text-lg text-ink">Default Flow Nodes</h3>
        <div className="grid gap-4 lg:grid-cols-3">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="auto-greeting" className="text-xs font-semibold uppercase tracking-wider text-ink-dim">
              Initial Greeting
            </label>
            <textarea
              id="auto-greeting"
              rows={3}
              className={field}
              value={form.greetingMessage}
              onChange={updateText('greetingMessage')}
              required
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <label htmlFor="auto-fallback" className="text-xs font-semibold uppercase tracking-wider text-ink-dim">
              Fallback (No Match)
            </label>
            <textarea
              id="auto-fallback"
              rows={3}
              className={field}
              value={form.fallbackReply}
              onChange={updateText('fallbackReply')}
              required
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <label htmlFor="auto-confirm" className="text-xs font-semibold uppercase tracking-wider text-ink-dim">
              Inbox Confirmation
            </label>
            <textarea
              id="auto-confirm"
              rows={3}
              className={field}
              value={form.confirmationReply}
              onChange={updateText('confirmationReply')}
              required
            />
          </div>
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-4">
          <button
            type="submit"
            disabled={saving}
            className="flex items-center gap-2 rounded-full bg-brand px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-brand-2 disabled:opacity-60"
          >
            <Save size={16} /> {saving ? 'Saving…' : 'Save Workflow'}
          </button>
          {status === 'saved' && (
            <span className="text-sm font-medium text-accent">Workflow saved to Supabase.</span>
          )}
          {status === 'error' && (
            <span className="text-sm text-red-500">
              Could not save workflow. Check your Supabase connection and permissions.
            </span>
          )}
        </div>
      </div>
    </form>
  )
}

// ----- Dedicated chat logs panel -----
function ChatLogsPanel({
  chatLogs,
  supabaseError,
  onReply,
  onDelete,
  onDeleteAll,
}: {
  chatLogs: ChatLogRow[]
  supabaseError: string | null
  onReply: (sessionId: string, replyText: string) => Promise<void>
  onDelete: (id: string) => Promise<void>
  onDeleteAll: () => Promise<void>
}) {
  const [query, setQuery] = useState('')
  const [ruleFilter, setRuleFilter] = useState('all')
  const [confirmClear, setConfirmClear] = useState(false)
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({})
  const [sendingSession, setSendingSession] = useState<string | null>(null)
  const [openSessions, setOpenSessions] = useState<Record<string, boolean>>({})

  const toggleSession = (sessionId: string) =>
    setOpenSessions((prev) => ({ ...prev, [sessionId]: !prev[sessionId] }))

  // Unique matched rules for the filter pills
  const uniqueRules = useMemo(() => {
    const rules = new Set<string>()
    chatLogs.forEach((l) => { if (l.matched_rule) rules.add(l.matched_rule) })
    return Array.from(rules)
  }, [chatLogs])

  // Group by session_id
  const grouped = useMemo(() => {
    const q = query.trim().toLowerCase()
    const filtered = chatLogs.filter((l) => {
      if (ruleFilter !== 'all' && l.matched_rule !== ruleFilter) return false
      if (!q) return true
      return (
        l.visitor_message.toLowerCase().includes(q) ||
        (l.bot_reply ?? '').toLowerCase().includes(q) ||
        l.session_id.toLowerCase().includes(q)
      )
    })
    const map = new Map<string, ChatLogRow[]>()
    filtered.forEach((l) => {
      const existing = map.get(l.session_id) ?? []
      map.set(l.session_id, [...existing, l])
    })
    return map
  }, [chatLogs, query, ruleFilter])

  const totalFiltered = Array.from(grouped.values()).reduce((a, v) => a + v.length, 0)

  return (
    <div className="flex flex-col gap-5">
      {supabaseError && (
        <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-xs text-amber-300">
          Supabase chat_logs notice: {supabaseError} (Showing locally saved chat logs in the meantime.)
        </div>
      )}
      {/* Header toolbar */}
      <div className="rounded-2xl border border-line bg-surface p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-xl text-ink">Visitor Chat Conversations</h2>
            <p className="text-sm text-ink-dim">
              {chatLogs.length} message{chatLogs.length !== 1 ? 's' : ''} logged — grouped by session
            </p>
          </div>
          {chatLogs.length > 0 && (
            confirmClear ? (
              <div className="flex items-center gap-2">
                <span className="text-xs text-ink-dim">Are you sure?</span>
                <button
                  type="button"
                  onClick={async () => { await onDeleteAll(); setConfirmClear(false) }}
                  className="rounded-full bg-red-500 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-red-600"
                >
                  Yes, clear all
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmClear(false)}
                  className="rounded-full border border-line px-3.5 py-2 text-xs font-semibold text-ink-dim transition-colors hover:border-brand hover:text-ink"
                >
                  Cancel
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmClear(true)}
                className="flex items-center gap-1.5 rounded-full border border-line px-3.5 py-2 text-xs font-semibold text-ink-dim transition-colors hover:border-red-400 hover:text-red-500"
              >
                <Trash2 size={13} /> Clear all logs
              </button>
            )
          )}
        </div>

        {/* Filters */}
        <div className="flex flex-wrap items-center gap-2">
          <SearchInput value={query} onChange={setQuery} placeholder="Search messages…" />
          <div className="flex flex-wrap gap-1.5">
            <FilterPill active={ruleFilter === 'all'} onClick={() => setRuleFilter('all')}>All</FilterPill>
            {uniqueRules.map((r) => (
              <FilterPill key={r} active={ruleFilter === r} onClick={() => setRuleFilter(r)}>
                {r}
              </FilterPill>
            ))}
          </div>
        </div>
      </div>

      {/* Log groups */}
      {chatLogs.length === 0 ? (
        <Empty label="No chat conversations logged yet." />
      ) : grouped.size === 0 ? (
        <Empty label="No matching conversations." />
      ) : (
        <div className="flex flex-col gap-4">
          <p className="text-xs text-ink-dim">{totalFiltered} message{totalFiltered !== 1 ? 's' : ''} in {grouped.size} session{grouped.size !== 1 ? 's' : ''}</p>
          <AnimatePresence initial={false}>
            {Array.from(grouped.entries()).map(([sessionId, logs]) => {
              const first = logs[0]
              const locationStr = [first.city, first.region, first.country].filter(Boolean).join(', ')
              const deviceIcon =
                first.device_type === 'Mobile' ? <Smartphone size={12} /> :
                first.device_type === 'Tablet' ? <Monitor size={12} /> :
                <Monitor size={12} />

              const isOpen = Boolean(openSessions[sessionId])
              const previewText =
                first.visitor_message || first.bot_reply || 'Chat conversation'

              return (
                <motion.section
                  key={sessionId}
                  layout
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, x: -12 }}
                  className="rounded-2xl border border-line bg-surface overflow-hidden"
                >
                  {/* Collapsible session header */}
                  <button
                    type="button"
                    onClick={() => toggleSession(sessionId)}
                    aria-expanded={isOpen}
                    className={`flex w-full items-center justify-between gap-3 bg-bg/50 px-5 py-3 text-left transition-colors hover:bg-bg ${
                      isOpen ? 'border-b border-line' : ''
                    }`}
                  >
                    <div className="flex flex-col gap-1 min-w-0 flex-1">
                      {/* Row 1: session ID + count + time + preview */}
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-md bg-brand/10 px-2 py-0.5 font-mono text-[11px] font-semibold text-brand">
                          {sessionId.slice(-10)}
                        </span>
                        <span className="text-xs text-ink-dim">
                          {logs.length} message{logs.length !== 1 ? 's' : ''}
                        </span>
                        <span className="text-xs text-ink-dim/60">
                          {formatDate(logs[0].created_at)}
                        </span>
                        {!isOpen && (
                          <span className="truncate text-xs text-ink-dim max-w-md">
                            — &ldquo;{previewText}&rdquo;
                          </span>
                        )}
                      </div>

                      {/* Row 2: IP + location + device */}
                      <div className="flex flex-wrap items-center gap-3 text-[11px] text-ink-dim">
                        {first.ip_address && (
                          <span className="flex items-center gap-1">
                            <Globe size={11} className="text-brand/60" />
                            {first.ip_address}
                          </span>
                        )}
                        {locationStr && (
                          <span className="flex items-center gap-1">
                            <MapPin size={11} className="text-brand/60" />
                            {locationStr}
                          </span>
                        )}
                        {first.device_type && (
                          <span className="flex items-center gap-1">
                            {deviceIcon}
                            {first.device_type}
                            {first.browser ? ` · ${first.browser}` : ''}
                            {first.os ? ` · ${first.os}` : ''}
                          </span>
                        )}
                      </div>
                    </div>

                    <ChevronDown
                      size={17}
                      className={`shrink-0 text-ink-dim transition-transform duration-200 ${
                        isOpen ? 'rotate-180 text-brand' : ''
                      }`}
                    />
                  </button>

                  {isOpen && (
                    <>
                      {/* Messages in this session (chronological order) */}
                  <div className="divide-y divide-line">
                    {[...logs].reverse().map((log) => {
                      const isAdminReply = log.matched_rule === 'admin_reply'
                      return (
                        <div key={log.id} className="px-5 py-4">
                          <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                            <div className="flex flex-wrap items-center gap-2">
                              {isAdminReply ? (
                                <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-400">
                                  Admin Reply
                                </span>
                              ) : log.matched_rule === 'live_chat' ? (
                                <span className="rounded-full bg-sky-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-sky-400">
                                  Live Chat
                                </span>
                              ) : log.matched_rule ? (
                                <span className="rounded-full bg-brand/10 px-2.5 py-0.5 text-[11px] font-semibold text-brand">
                                  {log.matched_rule}
                                </span>
                              ) : null}
                              <span className="text-[11px] text-ink-dim">{formatDate(log.created_at)}</span>
                            </div>
                            <button
                              type="button"
                              onClick={() => onDelete(log.id)}
                              aria-label="Delete this log"
                              className="text-ink-dim/50 transition-colors hover:text-red-500"
                            >
                              <Trash2 size={13} />
                            </button>
                          </div>
                          {/* Visitor bubble (hidden for admin-only replies) */}
                          {!isAdminReply && log.visitor_message && (
                            <div className="mb-2 flex justify-end">
                              <p className="max-w-[80%] rounded-2xl rounded-br-sm bg-brand px-4 py-2.5 text-sm text-white">
                                {log.visitor_message}
                              </p>
                            </div>
                          )}
                          {/* Bot or Admin reply bubble */}
                          {log.bot_reply && (
                            <div className="flex justify-start">
                              <p
                                className={`max-w-[80%] whitespace-pre-line rounded-2xl rounded-bl-sm px-4 py-2.5 text-sm ${
                                  isAdminReply
                                    ? 'border border-emerald-500/30 bg-emerald-500/10 text-ink'
                                    : 'bg-bg text-ink-dim'
                                }`}
                              >
                                {log.bot_reply}
                              </p>
                            </div>
                          )}
                        </div>
                      )
                    })}
                  </div>

                  {/* Inline reply composer */}
                  <form
                    onSubmit={async (e) => {
                      e.preventDefault()
                      const draft = (replyDrafts[sessionId] ?? '').trim()
                      if (!draft || sendingSession === sessionId) return
                      setSendingSession(sessionId)
                      try {
                        await onReply(sessionId, draft)
                        setReplyDrafts((prev) => ({ ...prev, [sessionId]: '' }))
                      } finally {
                        setSendingSession(null)
                      }
                    }}
                    className="flex items-center gap-2 border-t border-line bg-bg/40 px-5 py-3"
                  >
                    <input
                      type="text"
                      value={replyDrafts[sessionId] ?? ''}
                      onChange={(e) =>
                        setReplyDrafts((prev) => ({ ...prev, [sessionId]: e.target.value }))
                      }
                      placeholder="Reply to this chat…"
                      maxLength={2000}
                      className="min-w-0 flex-1 rounded-xl border border-line bg-surface px-3.5 py-2 text-sm text-ink placeholder:text-ink-dim/50 outline-none focus:border-brand focus:ring-2 focus:ring-brand/15"
                    />
                    <button
                      type="submit"
                      disabled={!(replyDrafts[sessionId] ?? '').trim() || sendingSession === sessionId}
                      className="flex shrink-0 items-center gap-1.5 rounded-xl bg-brand px-4 py-2 text-xs font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-40"
                    >
                      <Send size={13} />
                      {sendingSession === sessionId ? 'Sending…' : 'Send'}
                    </button>
                  </form>
                    </>
                  )}
                </motion.section>
              )
            })}
          </AnimatePresence>
        </div>
      )}
    </div>
  )
}

function WorkflowNode({
  icon,
  title,
  subtitle,
  tone,
}: {
  icon: React.ReactNode
  title: string
  subtitle: string
  tone?: 'brand'
}) {
  return (
    <div className="flex items-center gap-2.5 rounded-xl border border-line bg-surface px-3.5 py-2.5 shadow-2xs">
      <span
        className={`grid h-8 w-8 shrink-0 place-items-center rounded-lg ${
          tone === 'brand' ? 'bg-brand text-white' : 'bg-bg text-brand'
        }`}
      >
        {icon}
      </span>
      <div>
        <p className="text-xs font-semibold text-ink">{title}</p>
        <p className="text-[11px] text-ink-dim">{subtitle}</p>
      </div>
    </div>
  )
}

// ----- Account & password panel -----
function AccountPanel({ email }: { email: string }) {
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [saved, setSaved] = useState(false)

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setError('')
    setSaved(false)

    if (password.length < 8) {
      setError('Password must be at least 8 characters long.')
      return
    }
    if (password !== confirm) {
      setError('Passwords do not match.')
      return
    }
    if (!supabase) return

    setSaving(true)
    const { error: updateError } = await supabase.auth.updateUser({ password })
    setSaving(false)

    if (updateError) {
      setError(updateError.message || 'Could not update password. Please try again.')
      return
    }

    setPassword('')
    setConfirm('')
    setSaved(true)
  }

  const field =
    'w-full rounded-xl border border-line bg-bg px-4 py-2.5 text-sm text-ink outline-none transition-all focus:border-brand focus:ring-2 focus:ring-brand/15'

  return (
    <form
      onSubmit={handleSubmit}
      className="max-w-xl rounded-2xl border border-line bg-surface p-6 sm:p-8"
    >
      <div className="mb-6">
        <h3 className="font-display text-xl text-ink">Change Password</h3>
        <p className="mt-1 text-sm text-ink-dim">
          Signed in as <span className="font-medium text-ink">{email}</span>
        </p>
      </div>

      <div className="flex flex-col gap-4">
        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="new-password"
            className="text-xs font-semibold uppercase tracking-wider text-ink-dim"
          >
            New Password
          </label>
          <input
            id="new-password"
            type="password"
            autoComplete="new-password"
            minLength={8}
            className={field}
            value={password}
            onChange={(e) => {
              setSaved(false)
              setError('')
              setPassword(e.target.value)
            }}
            placeholder="At least 8 characters"
            required
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="confirm-password"
            className="text-xs font-semibold uppercase tracking-wider text-ink-dim"
          >
            Confirm New Password
          </label>
          <input
            id="confirm-password"
            type="password"
            autoComplete="new-password"
            minLength={8}
            className={field}
            value={confirm}
            onChange={(e) => {
              setSaved(false)
              setError('')
              setConfirm(e.target.value)
            }}
            placeholder="Re-enter new password"
            required
          />
        </div>
      </div>

      {error && <p className="mt-4 text-sm text-red-500">{error}</p>}
      {saved && (
        <p className="mt-4 text-sm font-medium text-accent">
          Password updated successfully.
        </p>
      )}

      <div className="mt-6">
        <button
          type="submit"
          disabled={saving}
          className="flex items-center gap-2 rounded-full bg-brand px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-brand-2 disabled:opacity-60"
        >
          <KeyRound size={16} /> {saving ? 'Updating…' : 'Update Password'}
        </button>
      </div>
    </form>
  )
}

// ----- Trash / Recovery panel -----
type TrashTableName =
  | 'reviews'
  | 'messages'
  | 'chat_logs'
  | 'appointments'
  | 'clients'
  | 'va_tasks'
  | 'invoices'

interface TrashedItem {
  table: TrashTableName
  kindLabel: string
  id: string
  title: string
  subtitle: string
  deletedAt: string
}

function TrashPanel({
  items,
  onRestore,
  onPermanentDelete,
  onEmptyTrash,
}: {
  items: TrashedItem[]
  onRestore: (table: TrashTableName, id: string) => void
  onPermanentDelete: (table: TrashTableName, id: string) => void
  onEmptyTrash: () => void
}) {
  const [filterKind, setFilterKind] = useState<string>('all')
  const [query, setQuery] = useState('')

  const kinds = useMemo(() => {
    const unique = Array.from(new Set(items.map((i) => i.kindLabel)))
    return ['all', ...unique]
  }, [items])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return items.filter((item) => {
      if (filterKind !== 'all' && item.kindLabel !== filterKind) return false
      if (!q) return true
      return (
        item.title.toLowerCase().includes(q) ||
        item.subtitle.toLowerCase().includes(q) ||
        item.kindLabel.toLowerCase().includes(q)
      )
    })
  }, [items, filterKind, query])

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-surface p-5">
        <div>
          <h3 className="font-display text-lg font-bold text-ink">
            Trash &amp; Recovery ({items.length})
          </h3>
          <p className="mt-0.5 text-xs text-ink-dim">
            Deleted items are kept safely here instead of being erased from the database. Restore them anytime or delete permanently.
          </p>
        </div>
        {items.length > 0 && (
          <button
            type="button"
            onClick={() => {
              if (
                window.confirm(
                  `Permanently delete all ${items.length} item(s) in Trash? This cannot be undone.`,
                )
              ) {
                onEmptyTrash()
              }
            }}
            className="inline-flex items-center gap-1.5 rounded-full border border-red-300 bg-red-50 px-4 py-2 text-xs font-semibold text-red-700 transition-colors hover:bg-red-100"
          >
            <Trash2 size={14} /> Empty Trash
          </button>
        )}
      </div>

      {items.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2">
            {kinds.map((k) => (
              <FilterPill
                key={k}
                active={filterKind === k}
                onClick={() => setFilterKind(k)}
              >
                {k === 'all' ? `All (${items.length})` : k}
              </FilterPill>
            ))}
          </div>
          <SearchInput
            value={query}
            onChange={setQuery}
            placeholder="Search trashed items..."
          />
        </div>
      )}

      {filtered.length === 0 ? (
        <Empty
          label={
            items.length === 0
              ? 'Trash is empty. Deleted items will appear here for recovery.'
              : 'No trashed items match your filter.'
          }
        />
      ) : (
        <div className="space-y-3">
          {filtered.map((item) => (
            <div
              key={`${item.table}-${item.id}`}
              className="flex flex-col justify-between gap-3 rounded-2xl border border-line bg-surface p-4 sm:flex-row sm:items-center"
            >
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-bg px-2.5 py-0.5 text-[11px] font-semibold text-ink-dim border border-line">
                    {item.kindLabel}
                  </span>
                  <p className="truncate text-sm font-semibold text-ink">{item.title}</p>
                </div>
                {item.subtitle && (
                  <p className="mt-1 line-clamp-2 text-xs text-ink-dim">{item.subtitle}</p>
                )}
                <p className="mt-1.5 text-[11px] text-ink-dim/70">
                  Deleted {formatDate(item.deletedAt)}
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <button
                  type="button"
                  onClick={() => onRestore(item.table, item.id)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-line bg-bg px-3.5 py-1.5 text-xs font-semibold text-ink transition-colors hover:border-brand hover:text-brand"
                >
                  <RotateCcw size={13} /> Restore
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (
                      window.confirm(
                        `Permanently delete "${item.title}"? This cannot be undone.`,
                      )
                    ) {
                      onPermanentDelete(item.table, item.id)
                    }
                  }}
                  className="inline-flex items-center gap-1.5 rounded-full border border-line px-3.5 py-1.5 text-xs font-semibold text-red-600 transition-colors hover:border-red-400 hover:bg-red-50"
                >
                  <Trash2 size={13} /> Delete forever
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

// ----- Small UI primitives -----
function StatCard({
  label,
  value,
  accent,
}: {
  label: string
  value: number | string
  accent?: boolean
}) {
  return (
    <div className="rounded-2xl border border-line bg-surface p-5">
      <p className={`font-display text-3xl font-bold ${accent ? 'text-brand' : 'text-ink'}`}>{value}</p>
      <p className="text-sm text-ink-dim">{label}</p>
    </div>
  )
}

function SidebarLink({
  active,
  onClick,
  children,
}: {
  active: boolean
  onClick: () => void
  children: React.ReactNode
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-colors ${
        active
          ? 'bg-brand text-white shadow-xs'
          : 'text-ink-dim hover:bg-bg hover:text-ink'
      }`}
    >
      {children}
    </button>
  )
}

function FilterPill({
  active,
  onClick,
  children,
}: {
  active: boolean
  onClick: () => void
  children: React.ReactNode
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
        active
          ? 'bg-ink text-surface'
          : 'border border-line bg-surface text-ink-dim hover:border-brand hover:text-ink'
      }`}
    >
      {children}
    </button>
  )
}

function SearchInput({
  value,
  onChange,
  placeholder,
}: {
  value: string
  onChange: (next: string) => void
  placeholder: string
}) {
  return (
    <div className="relative w-full sm:w-64">
      <Search
        size={15}
        className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-dim"
      />
      <input
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full rounded-full border border-line bg-surface py-1.5 pl-9 pr-4 text-sm text-ink outline-none transition-colors focus:border-brand"
      />
    </div>
  )
}

function Badge({ children }: { children: React.ReactNode }) {
  return (
    <span className="ml-0.5 inline-flex min-w-5 items-center justify-center rounded-full bg-white/25 px-1.5 text-xs font-bold">
      {children}
    </span>
  )
}

function IconAction({
  title,
  onClick,
  children,
  accent,
  danger,
}: {
  title: string
  onClick: () => void
  children: React.ReactNode
  accent?: boolean
  danger?: boolean
}) {
  const tone = danger
    ? 'hover:border-red-400 hover:text-red-500'
    : accent
      ? 'hover:border-accent hover:text-accent'
      : 'hover:border-brand hover:text-ink'
  return (
    <button
      title={title}
      aria-label={title}
      onClick={onClick}
      className={`flex h-9 w-9 items-center justify-center rounded-full border border-line text-ink-dim transition-colors ${tone}`}
    >
      {children}
    </button>
  )
}

function Empty({ label }: { label: string }) {
  return (
    <div className="rounded-2xl border border-dashed border-line bg-surface py-16 text-center text-sm text-ink-dim">
      {label}
    </div>
  )
}

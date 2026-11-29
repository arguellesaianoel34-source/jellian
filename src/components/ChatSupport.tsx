import { useEffect, useRef, useState, type FormEvent } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { RotateCcw, Send, Sparkles, X } from 'lucide-react'
import { runChatAutomation } from '../lib/chatAutomation'
import { isSupabaseConfigured, supabase, type ChatLogRow } from '../lib/supabase'
import { useChatAutomationConfig, useSiteProfile } from '../lib/useSiteContent'

const LIVE_CHAT_TIMEOUT_MS = 10 * 60 * 1000 // 10 minutes

interface ChatMessage {
  id: string
  sender: 'assistant' | 'user'
  text: string
  createdAt?: number
}

// ----- Visitor fingerprint -----
interface VisitorInfo {
  ip_address: string | null
  city: string | null
  region: string | null
  country: string | null
  timezone: string | null
  device_type: string
  browser: string
  os: string
  screen_size: string
}

function detectBrowser(ua: string): string {
  if (/Edg\//i.test(ua)) return 'Edge'
  if (/OPR\//i.test(ua) || /Opera/i.test(ua)) return 'Opera'
  if (/Chrome\//i.test(ua) && !/Chromium/i.test(ua)) return 'Chrome'
  if (/Firefox\//i.test(ua)) return 'Firefox'
  if (/Safari\//i.test(ua)) return 'Safari'
  if (/MSIE|Trident/i.test(ua)) return 'IE'
  return 'Unknown'
}

function detectOS(ua: string): string {
  if (/Windows NT 10/i.test(ua)) return 'Windows 10/11'
  if (/Windows NT/i.test(ua)) return 'Windows'
  if (/Mac OS X/i.test(ua)) return 'macOS'
  if (/Android/i.test(ua)) return 'Android'
  if (/iPhone|iPad/i.test(ua)) return 'iOS'
  if (/Linux/i.test(ua)) return 'Linux'
  return 'Unknown'
}

function detectDevice(ua: string): string {
  if (/Mobi|Android.*Mobile|iPhone/i.test(ua)) return 'Mobile'
  if (/iPad|Android(?!.*Mobile)/i.test(ua)) return 'Tablet'
  return 'Desktop'
}

async function collectVisitorInfo(): Promise<VisitorInfo> {
  const ua = navigator.userAgent
  const base: VisitorInfo = {
    ip_address: null,
    city: null,
    region: null,
    country: null,
    timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
    device_type: detectDevice(ua),
    browser: detectBrowser(ua),
    os: detectOS(ua),
    screen_size: `${window.screen.width}x${window.screen.height}`,
  }
  try {
    const res = await fetch('https://ipapi.co/json/', { signal: AbortSignal.timeout(4000) })
    if (res.ok) {
      const data = await res.json() as {
        ip?: string; city?: string; region?: string; country_name?: string; timezone?: string
      }
      return {
        ...base,
        ip_address: data.ip ?? null,
        city: data.city ?? null,
        region: data.region ?? null,
        country: data.country_name ?? null,
        timezone: data.timezone ?? base.timezone,
      }
    }
  } catch {
    // network blocked or timed out — fall back to local info only
  }
  return base
}

const CHAT_STORAGE_KEY = 'portfolio_chat_history_v1'
const CHAT_SESSION_KEY = 'portfolio_chat_session_v1'

function loadStoredMessages(greeting: string): ChatMessage[] {
  try {
    const raw = window.localStorage.getItem(CHAT_STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw) as ChatMessage[]
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed.slice(-50)
      }
    }
  } catch {
    // ignore storage errors
  }
  return [{ id: 'welcome', sender: 'assistant', text: greeting }]
}

function getOrCreateSessionId(): string {
  try {
    const existing = window.localStorage.getItem(CHAT_SESSION_KEY)
    if (existing) return existing
    const id = `sess-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
    window.localStorage.setItem(CHAT_SESSION_KEY, id)
    return id
  } catch {
    return `sess-${Date.now()}`
  }
}

/** Renders a plain string with **bold** markers and \n line breaks as React nodes. */
function RichText({ text }: { text: string }) {
  const lines = text.split('\n')
  return (
    <>
      {lines.map((line, li) => {
        // Split on **word** markers
        const parts = line.split(/(\*\*[^*]+\*\*)/g)
        return (
          <span key={li}>
            {parts.map((part, pi) => {
              if (part.startsWith('**') && part.endsWith('**')) {
                return <strong key={pi}>{part.slice(2, -2)}</strong>
              }
              return <span key={pi}>{part}</span>
            })}
            {li < lines.length - 1 && <br />}
          </span>
        )
      })}
    </>
  )
}

export function ChatSupport() {
  const liveProfile = useSiteProfile()
  const chatConfig = useChatAutomationConfig()
  const [open, setOpen] = useState(false)
  const [input, setInput] = useState('')
  const [thinking, setThinking] = useState(false)
  const [showContactForm, setShowContactForm] = useState(false)
  const [prompts, setPrompts] = useState<string[]>(() =>
    chatConfig.rules.filter((r) => r.enabled).slice(0, 4).map((r) => r.label),
  )
  const [messages, setMessages] = useState<ChatMessage[]>(() =>
    loadStoredMessages(chatConfig.greetingMessage),
  )
  const sessionIdRef = useRef<string>(getOrCreateSessionId())
  const visitorInfoRef = useRef<VisitorInfo | null>(null)

  // Collect visitor info once when the chat is first opened
  useEffect(() => {
    if (open && !visitorInfoRef.current) {
      collectVisitorInfo().then((info) => { visitorInfoRef.current = info })
    }
  }, [open])

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [note, setNote] = useState('')
  const [sending, setSending] = useState(false)
  const [formError, setFormError] = useState('')

  const listRef = useRef<HTMLDivElement | null>(null)
  const replyTimerRef = useRef<number | null>(null)
  const inputRef = useRef<HTMLInputElement | null>(null)

  // Cleanup timer on unmount
  useEffect(() => {
    return () => {
      if (replyTimerRef.current) window.clearTimeout(replyTimerRef.current)
    }
  }, [])

  // Sync greeting / prompts when admin config changes
  useEffect(() => {
    setMessages((prev) =>
      prev.map((m) => (m.id === 'welcome' ? { ...m, text: chatConfig.greetingMessage } : m)),
    )
    setPrompts(chatConfig.rules.filter((r) => r.enabled).slice(0, 4).map((r) => r.label))
  }, [chatConfig.greetingMessage, chatConfig.rules])

  // Persist chat conversation in localStorage
  useEffect(() => {
    try {
      window.localStorage.setItem(CHAT_STORAGE_KEY, JSON.stringify(messages.slice(-50)))
    } catch {
      // ignore storage quota errors
    }
  }, [messages])

  // Auto-scroll to bottom on new messages
  useEffect(() => {
    if (!open) return
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: 'smooth' })
  }, [messages, showContactForm, thinking, open])

  // Focus input when chat opens
  useEffect(() => {
    if (open) setTimeout(() => inputRef.current?.focus(), 200)
  }, [open])

  // Poll for live admin replies for this session when chat is open
  useEffect(() => {
    if (!open) return
    let active = true

    const syncAdminReplies = async () => {
      const sid = sessionIdRef.current
      const found: Array<{ id: string; text: string; createdAt: number }> = []

      // 1. Check localStorage backup (same-browser testing / offline fallback)
      try {
        const raw = window.localStorage.getItem('portfolio_chat_logs_v1')
        if (raw) {
          const list: ChatLogRow[] = JSON.parse(raw)
          list
            .filter((r) => r.session_id === sid && r.matched_rule === 'admin_reply' && r.bot_reply)
            .reverse()
            .forEach((r) =>
              found.push({
                id: `admin-${r.id}`,
                text: r.bot_reply,
                createdAt: new Date(r.created_at).getTime() || Date.now(),
              }),
            )
        }
      } catch {}

      // 2. Check Supabase RPC if configured
      if (isSupabaseConfigured && supabase) {
        try {
          const { data, error } = await supabase.rpc('get_admin_replies', { p_session_id: sid })
          if (!error && Array.isArray(data)) {
            data.forEach((r: { id: string; bot_reply: string; created_at?: string }) => {
              if (r.bot_reply && !found.some((f) => f.id === `admin-${r.id}`)) {
                found.push({
                  id: `admin-${r.id}`,
                  text: r.bot_reply,
                  createdAt: r.created_at ? new Date(r.created_at).getTime() || Date.now() : Date.now(),
                })
              }
            })
          }
        } catch {}
      }

      if (!active || found.length === 0) return
      const foundMap = new Map(found.map((f) => [f.id, f]))
      setMessages((prev) => {
        let changed = false
        const updated = prev.map((m) => {
          const match = foundMap.get(m.id)
          if (match && !m.createdAt) {
            changed = true
            return { ...m, createdAt: match.createdAt }
          }
          return m
        })
        const existingIds = new Set(updated.map((m) => m.id))
        const incoming = found.filter((f) => !existingIds.has(f.id))
        if (incoming.length === 0) return changed ? updated : prev
        return [
          ...updated,
          ...incoming.map((f) => ({
            id: f.id,
            sender: 'assistant' as const,
            text: f.text,
            createdAt: f.createdAt,
          })),
        ]
      })
    }

    void syncAdminReplies()

    const onStorage = (e: StorageEvent) => {
      if (e.key === 'portfolio_chat_logs_v1') void syncAdminReplies()
    }
    window.addEventListener('storage', onStorage)

    const client = isSupabaseConfigured ? supabase : null
    const sid = sessionIdRef.current
    const channel = client
      ? client
          .channel(`chat-replies-${sid}`)
          .on(
            'postgres_changes',
            {
              event: 'INSERT',
              schema: 'public',
              table: 'chat_logs',
              filter: `session_id=eq.${sid}`,
            },
            () => void syncAdminReplies(),
          )
          .subscribe()
      : null

    const timer = window.setInterval(() => {
      if (document.visibilityState === 'visible') void syncAdminReplies()
    }, 3000)

    return () => {
      active = false
      window.removeEventListener('storage', onStorage)
      window.clearInterval(timer)
      if (client && channel) void client.removeChannel(channel)
    }
  }, [open])

  const [now, setNow] = useState(() => Date.now())

  useEffect(() => {
    if (!open) return
    setNow(Date.now())
    const tick = window.setInterval(() => setNow(Date.now()), 15000)
    return () => window.clearInterval(tick)
  }, [open])

  const latestAdminReplyAt = messages.reduce(
    (max, m) => (m.id.startsWith('admin-') ? Math.max(max, m.createdAt ?? 0) : max),
    0,
  )
  // Live chat stays active for 10 minutes after the last admin reply; after that, automation resumes
  const hasAdminReplied =
    latestAdminReplyAt > 0 && now - latestAdminReplyAt < LIVE_CHAT_TIMEOUT_MS

  const persistChatLog = (visitorMessage: string, botReply: string, matchedRule: string | null) => {
    const logEntry: ChatLogRow = {
      id: `local-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      session_id: sessionIdRef.current,
      visitor_message: visitorMessage.slice(0, 500),
      bot_reply: botReply.slice(0, 2000),
      matched_rule: matchedRule,
      created_at: new Date().toISOString(),
      ip_address: visitorInfoRef.current?.ip_address ?? null,
      city: visitorInfoRef.current?.city ?? null,
      region: visitorInfoRef.current?.region ?? null,
      country: visitorInfoRef.current?.country ?? null,
      timezone: visitorInfoRef.current?.timezone ?? null,
      device_type: visitorInfoRef.current?.device_type ?? null,
      browser: visitorInfoRef.current?.browser ?? null,
      os: visitorInfoRef.current?.os ?? null,
      screen_size: visitorInfoRef.current?.screen_size ?? null,
    }

    // 1. Immediately store to browser localStorage backup list
    try {
      const raw = window.localStorage.getItem('portfolio_chat_logs_v1')
      const existing: ChatLogRow[] = raw ? JSON.parse(raw) : []
      existing.unshift(logEntry)
      window.localStorage.setItem('portfolio_chat_logs_v1', JSON.stringify(existing.slice(0, 200)))
    } catch (err) {
      console.warn('Could not save chat log to localStorage backup:', err)
    }

    // 2. Persist to Supabase if configured (non-blocking, with fallback)
    if (isSupabaseConfigured && supabase) {
      const client = supabase
      const corePayload = {
        session_id: logEntry.session_id,
        visitor_message: logEntry.visitor_message,
        bot_reply: logEntry.bot_reply,
        matched_rule: logEntry.matched_rule,
      }
      const fullPayload = {
        ...corePayload,
        ...(visitorInfoRef.current ?? {}),
      }

      void (async () => {
        try {
          const { error } = await client.from('chat_logs').insert(fullPayload)
          if (error) {
            // Retry with core columns if tracking columns are not yet in the DB schema
            const retry = await client.from('chat_logs').insert(corePayload)
            if (retry.error) {
              console.warn('[ChatSupport] Note: Supabase chat_logs table needs setup:', retry.error.message)
            }
          }
        } catch (err) {
          console.warn('[ChatSupport] Supabase insert failed:', err)
        }
      })()
    }
  }

  const sendPrompt = (text: string) => {
    const trimmed = text.trim()
    if (!trimmed || thinking) return

    const userMsg: ChatMessage = { id: `u-${Date.now()}`, sender: 'user', text: trimmed }
    const nextHistory = [...messages, userMsg]
    setMessages(nextHistory)
    setInput('')

    // Once the admin has replied, pause automated bot replies for 10 minutes
    const liveActive =
      latestAdminReplyAt > 0 && Date.now() - latestAdminReplyAt < LIVE_CHAT_TIMEOUT_MS
    if (liveActive) {
      persistChatLog(trimmed, '', 'live_chat')
      return
    }

    setThinking(true)

    // Slight delay simulates natural "typing" time (scales with response length)
    const delay = Math.min(300 + trimmed.length * 2, 800)
    replyTimerRef.current = window.setTimeout(() => {
      const reply = runChatAutomation(trimmed, liveProfile, chatConfig, nextHistory)
      setThinking(false)
      setMessages((prev) => [
        ...prev,
        { id: `a-${Date.now() + 1}`, sender: 'assistant', text: reply.text },
      ])
      if (reply.suggestedPrompts?.length) setPrompts(reply.suggestedPrompts)
      if (reply.openForm) setShowContactForm(true)

      persistChatLog(trimmed, reply.text, reply.matchedRule ?? null)
    }, delay)
  }

  const resetChat = () => {
    const fresh: ChatMessage[] = [
      { id: 'welcome', sender: 'assistant', text: chatConfig.greetingMessage },
    ]
    const nextSid = `sess-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
    sessionIdRef.current = nextSid
    setMessages(fresh)
    setShowContactForm(false)
    setPrompts(chatConfig.rules.filter((r) => r.enabled).slice(0, 4).map((r) => r.label))
    try {
      window.localStorage.setItem(CHAT_SESSION_KEY, nextSid)
      window.localStorage.setItem(CHAT_STORAGE_KEY, JSON.stringify(fresh))
    } catch {
      // ignore
    }
  }

  const handleChatSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    sendPrompt(input)
  }

  const handleDirectMessage = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setFormError('')

    const cleanName = name.trim()
    const cleanEmail = email.trim()
    const cleanNote = note.trim()

    const transcript = messages
      .filter((m) => m.id !== 'welcome')
      .slice(-8)
      .map((m) => `${m.sender === 'user' ? 'Visitor' : 'Assistant'}: ${m.text}`)
      .join('\n')

    const fullMessage = transcript
      ? `${cleanNote}\n\n--- Chat Conversation ---\n${transcript}`.slice(0, 2000)
      : cleanNote

    if (isSupabaseConfigured && supabase) {
      setSending(true)
      const { error } = await supabase.from('messages').insert({
        name: cleanName,
        email: cleanEmail,
        message: fullMessage,
      })
      setSending(false)
      if (error) {
        setFormError(
          `Could not send via inbox right now. You can email ${liveProfile.email} directly.`,
        )
        return
      }
    } else {
      const subject = `Chat inquiry from ${cleanName}`
      const body = `Name: ${cleanName}\nEmail: ${cleanEmail}\n\n${cleanNote}`
      window.location.href = `mailto:${liveProfile.email}?subject=${encodeURIComponent(
        subject,
      )}&body=${encodeURIComponent(body)}`
    }

    setMessages((prev) => [
      ...prev,
      {
        id: `a-${Date.now()}`,
        sender: 'assistant',
        text: chatConfig.confirmationReply,
      },
    ])
    setName('')
    setEmail('')
    setNote('')
    setShowContactForm(false)
  }

  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col items-end gap-3 sm:bottom-6 sm:right-6">
      <AnimatePresence>
        {open && (
          <motion.section
            initial={{ opacity: 0, y: 14, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 14, scale: 0.96 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            aria-label="Chat support"
            className="flex w-[calc(100vw-2rem)] max-w-sm flex-col overflow-hidden rounded-3xl border border-line bg-surface shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-center justify-between bg-brand px-5 py-4 text-white">
              <div className="flex items-center gap-3">
                <span className="relative h-10 w-10 shrink-0 rounded-full border-2 border-white/30 bg-surface">
                  <span className="block h-full w-full overflow-hidden rounded-full">
                    <img
                      src={`${import.meta.env.BASE_URL}profile-avatar.jpg`}
                      alt={liveProfile.name}
                      className="h-full w-full origin-top scale-125 object-cover object-top"
                    />
                  </span>
                  <span className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 animate-pulse rounded-full border-2 border-brand bg-emerald-400" />
                </span>
                <div>
                  <h3 className="font-display text-base font-semibold">Ask {liveProfile.firstName}</h3>
                  <p className="text-xs text-white/80">VA Support · Typically replies fast</p>
                </div>
              </div>
              <div className="flex items-center gap-1">
                {messages.length > 1 && (
                  <button
                    type="button"
                    onClick={resetChat}
                    aria-label="Clear chat conversation"
                    title="Clear chat"
                    className="rounded-full p-1.5 text-white/80 transition-colors hover:bg-white/15 hover:text-white"
                  >
                    <RotateCcw size={15} />
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label="Close chat"
                  className="rounded-full p-1.5 text-white/80 transition-colors hover:bg-white/15 hover:text-white"
                >
                  <X size={18} />
                </button>
              </div>
            </div>

            {/* Messages */}
            <div
              ref={listRef}
              className="flex max-h-[45vh] flex-col gap-3 overflow-y-auto bg-bg/50 p-4 sm:max-h-72"
            >
              {messages.map((m) => (
                <motion.div
                  key={m.id}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.18 }}
                  className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed ${
                    m.sender === 'user'
                      ? 'self-end rounded-br-sm bg-brand text-white'
                      : 'self-start rounded-bl-sm border border-line bg-surface text-ink'
                  }`}
                >
                  {m.id.startsWith('admin-') && (
                    <span className="mb-1 block text-[10px] font-semibold uppercase tracking-wider text-brand">
                      {liveProfile.firstName} · Live Reply
                    </span>
                  )}
                  {m.sender === 'assistant' ? <RichText text={m.text} /> : m.text}
                </motion.div>
              ))}

              {thinking && (
                <div className="flex self-start gap-1 rounded-2xl rounded-bl-sm border border-line bg-surface px-4 py-3">
                  {[0, 1, 2].map((i) => (
                    <span
                      key={i}
                      className="h-1.5 w-1.5 animate-bounce rounded-full bg-ink-dim"
                      style={{ animationDelay: `${i * 150}ms` }}
                    />
                  ))}
                </div>
              )}

              {/* Quick prompts (hidden once admin takes over the chat) */}
              {hasAdminReplied ? (
                <p className="pt-1 text-center text-[11px] text-ink-dim">
                  Live chat with {liveProfile.firstName} — automated replies paused
                </p>
              ) : (
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {prompts.map((q) => (
                    <button
                      key={q}
                      type="button"
                      onClick={() => sendPrompt(q)}
                      disabled={thinking}
                      className="inline-flex items-center gap-1 rounded-full border border-line bg-surface px-3 py-1 text-xs font-medium text-ink-dim transition-colors hover:border-brand hover:text-brand disabled:opacity-50"
                    >
                      <Sparkles size={11} className="text-brand" />
                      {q}
                    </button>
                  ))}
                </div>
              )}

              {/* Inline direct message form */}
              {showContactForm && (
                <motion.form
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  onSubmit={handleDirectMessage}
                  className="mt-1 flex flex-col gap-2 rounded-2xl border border-line bg-surface p-3.5"
                >
                  <p className="text-xs font-medium text-ink-dim">Send {liveProfile.firstName} a message:</p>
                  <input
                    type="text"
                    maxLength={120}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your name"
                    required
                    className="rounded-xl border border-line bg-bg px-3 py-2 text-xs text-ink outline-none focus:border-brand"
                  />
                  <input
                    type="email"
                    maxLength={254}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Your email"
                    required
                    className="rounded-xl border border-line bg-bg px-3 py-2 text-xs text-ink outline-none focus:border-brand"
                  />
                  <textarea
                    rows={2}
                    maxLength={2000}
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder="What do you need help with?"
                    required
                    className="resize-none rounded-xl border border-line bg-bg px-3 py-2 text-xs text-ink outline-none focus:border-brand"
                  />
                  {formError && <p className="text-xs text-red-500">{formError}</p>}
                  <div className="flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => setShowContactForm(false)}
                      className="text-xs text-ink-dim hover:text-ink"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={sending}
                      className="rounded-full bg-brand px-4 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-brand-2 disabled:opacity-60"
                    >
                      {sending ? 'Sending…' : 'Send Message'}
                    </button>
                  </div>
                </motion.form>
              )}
            </div>

            {/* Chat input */}
            <form
              onSubmit={handleChatSubmit}
              className="flex items-center gap-2 border-t border-line bg-surface px-3 py-2.5"
            >
              <input
                ref={inputRef}
                type="text"
                maxLength={300}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask me anything…"
                className="min-w-0 flex-1 rounded-full border border-line bg-bg px-3.5 py-2 text-sm text-ink outline-none focus:border-brand"
              />
              <button
                type="submit"
                disabled={thinking || !input.trim()}
                aria-label="Send chat message"
                className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-brand text-white transition-colors hover:bg-brand-2 disabled:opacity-50"
              >
                <Send size={15} />
              </button>
            </form>
            <p className="border-t border-line/60 bg-bg/60 px-3 py-1.5 text-center text-[10px] text-ink-dim">
              Chats may log your IP and device info to help us respond.
            </p>
          </motion.section>
        )}
      </AnimatePresence>

      {/* Launcher button */}
      <motion.button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        whileHover={{ scale: 1.04 }}
        whileTap={{ scale: 0.96 }}
        aria-label={open ? 'Close chat support' : 'Open chat support'}
        className="flex h-14 items-center gap-2.5 rounded-full border border-line bg-surface px-4 text-sm font-semibold text-ink shadow-lg transition-colors hover:border-brand"
      >
        <span className="relative grid h-9 w-9 shrink-0 place-items-center rounded-full bg-brand text-white">
          {open ? (
            <X size={16} />
          ) : (
            <span className="block h-full w-full overflow-hidden rounded-full border border-brand/30 bg-surface">
              <img
                src={`${import.meta.env.BASE_URL}profile-avatar.jpg`}
                alt={liveProfile.name}
                className="h-full w-full origin-top scale-125 object-cover object-top"
              />
            </span>
          )}
          {!open && (
            <span className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full border-2 border-surface bg-emerald-500" />
          )}
        </span>
        <span className="hidden sm:inline">Ask {liveProfile.firstName}</span>
      </motion.button>
    </div>
  )
}

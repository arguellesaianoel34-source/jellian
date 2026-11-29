import { useEffect, useRef, useState, type FormEvent } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { MessageCircle, Send, Sparkles, X } from 'lucide-react'
import { runChatAutomation } from '../lib/chatAutomation'
import { isSupabaseConfigured, supabase } from '../lib/supabase'
import { useChatAutomationConfig, useSiteProfile } from '../lib/useSiteContent'

interface ChatMessage {
  id: string
  sender: 'assistant' | 'user'
  text: string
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
  const [messages, setMessages] = useState<ChatMessage[]>(() => [
    {
      id: 'welcome',
      sender: 'assistant',
      text: chatConfig.greetingMessage,
    },
  ])

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [note, setNote] = useState('')
  const [sending, setSending] = useState(false)
  const [formError, setFormError] = useState('')

  const listRef = useRef<HTMLDivElement | null>(null)
  const replyTimerRef = useRef<number | null>(null)

  useEffect(() => {
    return () => {
      if (replyTimerRef.current) window.clearTimeout(replyTimerRef.current)
    }
  }, [])

  useEffect(() => {
    setMessages((prev) =>
      prev.map((m) => (m.id === 'welcome' ? { ...m, text: chatConfig.greetingMessage } : m)),
    )
    setPrompts(chatConfig.rules.filter((r) => r.enabled).slice(0, 4).map((r) => r.label))
  }, [chatConfig.greetingMessage, chatConfig.rules])

  useEffect(() => {
    if (!open) return
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: 'smooth' })
  }, [messages, showContactForm, thinking, open])

  const sendPrompt = (text: string) => {
    const trimmed = text.trim()
    if (!trimmed || thinking) return

    setMessages((prev) => [
      ...prev,
      { id: `u-${Date.now()}`, sender: 'user', text: trimmed },
    ])
    setInput('')
    setThinking(true)

    replyTimerRef.current = window.setTimeout(() => {
      const reply = runChatAutomation(trimmed, liveProfile, chatConfig)
      setThinking(false)
      setMessages((prev) => [
        ...prev,
        { id: `a-${Date.now() + 1}`, sender: 'assistant', text: reply.text },
      ])
      if (reply.suggestedPrompts) setPrompts(reply.suggestedPrompts)
      if (reply.openForm) setShowContactForm(true)
    }, 320)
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

    if (isSupabaseConfigured && supabase) {
      setSending(true)
      const { error } = await supabase.from('messages').insert({
        name: cleanName,
        email: cleanEmail,
        message: cleanNote,
      })
      setSending(false)
      if (error) {
        setFormError('Could not send your message. Please try again.')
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
              <div>
                <div className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
                  <h3 className="font-display text-base font-semibold">{liveProfile.name}</h3>
                </div>
                <p className="text-xs text-white/80">Chat Support · Typically replies fast</p>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close chat"
                className="rounded-full p-1.5 text-white/80 transition-colors hover:bg-white/15 hover:text-white"
              >
                <X size={18} />
              </button>
            </div>

            {/* Messages */}
            <div
              ref={listRef}
              className="flex max-h-[45vh] flex-col gap-3 overflow-y-auto bg-bg/50 p-4 sm:max-h-72"
            >
              {messages.map((m) => (
                <div
                  key={m.id}
                  className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed ${
                    m.sender === 'user'
                      ? 'self-end rounded-br-sm bg-brand text-white'
                      : 'self-start rounded-bl-sm border border-line bg-surface text-ink'
                  }`}
                >
                  {m.text}
                </div>
              ))}

              {thinking && (
                <div className="self-start rounded-2xl rounded-bl-sm border border-line bg-surface px-3.5 py-2 text-xs text-ink-dim">
                  Typing…
                </div>
              )}

              {/* Quick prompts */}
              <div className="flex flex-wrap gap-1.5 pt-1">
                {prompts.map((q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => sendPrompt(q)}
                    className="inline-flex items-center gap-1 rounded-full border border-line bg-surface px-3 py-1 text-xs font-medium text-ink-dim transition-colors hover:border-brand hover:text-brand"
                  >
                    <Sparkles size={11} className="text-brand" />
                    {q}
                  </button>
                ))}
              </div>

              {/* Inline direct message form */}
              {showContactForm && (
                <form
                  onSubmit={handleDirectMessage}
                  className="mt-1 flex flex-col gap-2 rounded-2xl border border-line bg-surface p-3.5"
                >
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
                    placeholder="Write your message…"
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
                      {sending ? 'Sending…' : 'Send to Inbox'}
                    </button>
                  </div>
                </form>
              )}
            </div>

            {/* Chat input */}
            <form
              onSubmit={handleChatSubmit}
              className="flex items-center gap-2 border-t border-line bg-surface px-3 py-2.5"
            >
              <input
                type="text"
                maxLength={300}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask a question…"
                className="min-w-0 flex-1 rounded-full border border-line bg-bg px-3.5 py-2 text-sm text-ink outline-none focus:border-brand"
              />
              <button
                type="submit"
                disabled={thinking}
                aria-label="Send chat message"
                className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-brand text-white transition-colors hover:bg-brand-2 disabled:opacity-60"
              >
                <Send size={15} />
              </button>
            </form>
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
        <span className="relative grid h-8 w-8 place-items-center rounded-full bg-brand text-white">
          {open ? <X size={16} /> : <MessageCircle size={16} />}
          {!open && (
            <span className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full border-2 border-surface bg-emerald-500" />
          )}
        </span>
        <span className="hidden sm:inline">Chat Support</span>
      </motion.button>
    </div>
  )
}

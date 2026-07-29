import { useCallback, useEffect, useState } from 'react'
import type { Session } from '@supabase/supabase-js'
import { AnimatePresence, motion } from 'framer-motion'
import {
  Check,
  EyeOff,
  Inbox,
  LogOut,
  Mail,
  MailOpen,
  RefreshCw,
  Star,
  Trash2,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { supabase, type MessageRow, type ReviewRow } from '../lib/supabase'
import { profile } from '../data/content'

type Tab = 'reviews' | 'messages'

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
  const [tab, setTab] = useState<Tab>('reviews')
  const [reviews, setReviews] = useState<ReviewRow[]>([])
  const [messages, setMessages] = useState<MessageRow[]>([])
  const [loading, setLoading] = useState(true)

  const load = useCallback(async () => {
    if (!supabase) return
    setLoading(true)
    const [rv, ms] = await Promise.all([
      supabase.from('reviews').select('*').order('created_at', { ascending: false }),
      supabase.from('messages').select('*').order('created_at', { ascending: false }),
    ])
    if (rv.data) setReviews(rv.data)
    if (ms.data) setMessages(ms.data)
    setLoading(false)
  }, [])

  useEffect(() => {
    load()
  }, [load])

  // ----- Review actions -----
  const setApproved = async (id: string, approved: boolean) => {
    if (!supabase) return
    setReviews((rs) => rs.map((r) => (r.id === id ? { ...r, approved } : r)))
    await supabase.from('reviews').update({ approved }).eq('id', id)
  }
  const deleteReview = async (id: string) => {
    if (!supabase) return
    setReviews((rs) => rs.filter((r) => r.id !== id))
    await supabase.from('reviews').delete().eq('id', id)
  }

  // ----- Message actions -----
  const setRead = async (id: string, read: boolean) => {
    if (!supabase) return
    setMessages((ms) => ms.map((m) => (m.id === id ? { ...m, read } : m)))
    await supabase.from('messages').update({ read }).eq('id', id)
  }
  const deleteMessage = async (id: string) => {
    if (!supabase) return
    setMessages((ms) => ms.filter((m) => m.id !== id))
    await supabase.from('messages').delete().eq('id', id)
  }

  const signOut = async () => {
    await supabase?.auth.signOut()
  }

  const pendingReviews = reviews.filter((r) => !r.approved).length
  const unreadMessages = messages.filter((m) => !m.read).length

  return (
    <div className="min-h-screen bg-bg">
      {/* Top bar */}
      <header className="sticky top-0 z-10 border-b border-line bg-surface/90 backdrop-blur-xl">
        <div className="container-full inner-wide flex items-center justify-between py-4">
          <div>
            <h1 className="font-display text-xl text-ink">
              Admin<span className="text-brand">.</span>
            </h1>
            <p className="text-xs text-ink-dim">{session.user.email}</p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={load}
              className="flex items-center gap-1.5 rounded-full border border-line px-3.5 py-2 text-sm font-medium text-ink-dim transition-colors hover:border-brand hover:text-ink"
            >
              <RefreshCw size={15} className={loading ? 'animate-spin' : ''} /> Refresh
            </button>
            <Link
              to="/"
              className="hidden rounded-full border border-line px-3.5 py-2 text-sm font-medium text-ink-dim transition-colors hover:border-brand hover:text-ink sm:block"
            >
              View site
            </Link>
            <button
              onClick={signOut}
              className="flex items-center gap-1.5 rounded-full bg-brand px-3.5 py-2 text-sm font-semibold text-white transition-colors hover:bg-brand-2"
            >
              <LogOut size={15} /> Sign out
            </button>
          </div>
        </div>
      </header>

      <main className="container-full inner-wide py-8">
        {/* Stats */}
        <div className="mb-8 grid grid-cols-2 gap-4 sm:grid-cols-4">
          <StatCard label="Total reviews" value={reviews.length} />
          <StatCard label="Pending review" value={pendingReviews} accent={pendingReviews > 0} />
          <StatCard label="Messages" value={messages.length} />
          <StatCard label="Unread" value={unreadMessages} accent={unreadMessages > 0} />
        </div>

        {/* Tabs */}
        <div className="mb-6 flex gap-2">
          <TabButton active={tab === 'reviews'} onClick={() => setTab('reviews')}>
            <Star size={16} /> Reviews
            {pendingReviews > 0 && <Badge>{pendingReviews}</Badge>}
          </TabButton>
          <TabButton active={tab === 'messages'} onClick={() => setTab('messages')}>
            <Inbox size={16} /> Messages
            {unreadMessages > 0 && <Badge>{unreadMessages}</Badge>}
          </TabButton>
        </div>

        {loading ? (
          <div className="flex justify-center py-20">
            <div className="h-7 w-7 animate-spin rounded-full border-2 border-line border-t-brand" />
          </div>
        ) : tab === 'reviews' ? (
          <ReviewsPanel
            reviews={reviews}
            onApprove={(id) => setApproved(id, true)}
            onHide={(id) => setApproved(id, false)}
            onDelete={deleteReview}
          />
        ) : (
          <MessagesPanel
            messages={messages}
            onToggleRead={(id, read) => setRead(id, read)}
            onDelete={deleteMessage}
          />
        )}
      </main>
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
  if (reviews.length === 0) return <Empty label="No reviews yet." />
  return (
    <div className="flex flex-col gap-3">
      <AnimatePresence initial={false}>
        {reviews.map((r) => (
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
                <div className="mb-1 flex items-center gap-2">
                  <span className="font-semibold text-ink">{r.name}</span>
                  <span className="flex gap-0.5">
                    {[1, 2, 3, 4, 5].map((n) => (
                      <Star
                        key={n}
                        size={14}
                        className={n <= r.rating ? 'fill-brand text-brand' : 'fill-transparent text-line'}
                        strokeWidth={1.5}
                      />
                    ))}
                  </span>
                  {r.approved ? (
                    <span className="rounded-full bg-accent/15 px-2 py-0.5 text-xs font-medium text-accent">
                      Approved
                    </span>
                  ) : (
                    <span className="rounded-full bg-brand/10 px-2 py-0.5 text-xs font-medium text-brand">
                      Pending
                    </span>
                  )}
                </div>
                <p className="text-sm text-ink-dim">{r.comment}</p>
                <p className="mt-1 text-xs text-ink-dim/70">{formatDate(r.created_at)}</p>
              </div>
              <div className="flex shrink-0 gap-2">
                {r.approved ? (
                  <IconAction title="Hide" onClick={() => onHide(r.id)}>
                    <EyeOff size={16} />
                  </IconAction>
                ) : (
                  <IconAction title="Approve" accent onClick={() => onApprove(r.id)}>
                    <Check size={16} />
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
  )
}

// ----- Messages panel -----
function MessagesPanel({
  messages,
  onToggleRead,
  onDelete,
}: {
  messages: MessageRow[]
  onToggleRead: (id: string, read: boolean) => void
  onDelete: (id: string) => void
}) {
  if (messages.length === 0) return <Empty label="No messages yet." />
  return (
    <div className="flex flex-col gap-3">
      <AnimatePresence initial={false}>
        {messages.map((m) => (
          <motion.article
            key={m.id}
            layout
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, x: -12 }}
            className={`rounded-2xl border p-5 ${
              m.read ? 'border-line bg-surface' : 'border-brand/30 bg-surface'
            }`}
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0">
                <div className="mb-1 flex items-center gap-2">
                  <span className="font-semibold text-ink">{m.name}</span>
                  {!m.read && (
                    <span className="rounded-full bg-brand/10 px-2 py-0.5 text-xs font-medium text-brand">
                      New
                    </span>
                  )}
                </div>
                <a
                  href={`mailto:${m.email}?subject=${encodeURIComponent(
                    `Re: your message to ${profile.name}`,
                  )}`}
                  className="text-sm text-brand transition-colors hover:underline"
                >
                  {m.email}
                </a>
                <p className="mt-2 whitespace-pre-wrap text-sm text-ink-dim">{m.message}</p>
                <p className="mt-1 text-xs text-ink-dim/70">{formatDate(m.created_at)}</p>
              </div>
              <div className="flex shrink-0 gap-2">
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
          </motion.article>
        ))}
      </AnimatePresence>
    </div>
  )
}

// ----- Small UI primitives -----
function StatCard({ label, value, accent }: { label: string; value: number; accent?: boolean }) {
  return (
    <div className="rounded-2xl border border-line bg-surface p-5">
      <p className={`font-display text-3xl font-bold ${accent ? 'text-brand' : 'text-ink'}`}>{value}</p>
      <p className="text-sm text-ink-dim">{label}</p>
    </div>
  )
}

function TabButton({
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
      onClick={onClick}
      className={`flex items-center gap-2 rounded-full px-4 py-2.5 text-sm font-semibold transition-colors ${
        active
          ? 'bg-brand text-white'
          : 'border border-line text-ink-dim hover:border-brand hover:text-ink'
      }`}
    >
      {children}
    </button>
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

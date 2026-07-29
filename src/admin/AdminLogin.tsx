import { useState, type FormEvent } from 'react'
import { motion } from 'framer-motion'
import { Lock } from 'lucide-react'
import { Link } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { profile } from '../data/content'

/** Email/password sign-in for the portfolio owner. */
export function AdminLogin() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (!supabase) return
    setError('')
    setSubmitting(true)
    const { error: authError } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    })
    setSubmitting(false)
    if (authError) {
      setError('Invalid email or password.')
    }
    // On success the auth listener in useAuth swaps in the dashboard.
  }

  const field =
    'w-full rounded-xl border border-line bg-bg px-4 py-3 text-sm text-ink outline-none transition-all focus:border-brand focus:ring-2 focus:ring-brand/15'

  return (
    <div className="flex min-h-screen items-center justify-center bg-bg px-6">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        className="w-full max-w-sm rounded-3xl border border-line bg-surface p-8 shadow-sm sm:p-10"
      >
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-brand/10 text-brand">
            <Lock size={22} />
          </div>
          <h1 className="font-display text-2xl text-ink">Admin Sign In</h1>
          <p className="mt-1 text-sm text-ink-dim">{profile.name}'s dashboard</p>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <label htmlFor="admin-email" className="text-sm font-semibold text-ink-dim">
              Email
            </label>
            <input
              id="admin-email"
              type="email"
              autoComplete="username"
              className={field}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              required
            />
          </div>
          <div className="flex flex-col gap-2">
            <label htmlFor="admin-password" className="text-sm font-semibold text-ink-dim">
              Password
            </label>
            <input
              id="admin-password"
              type="password"
              autoComplete="current-password"
              className={field}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              required
            />
          </div>

          {error && <p className="text-sm text-red-500">{error}</p>}

          <button
            type="submit"
            disabled={submitting}
            className="mt-2 rounded-full bg-brand py-3.5 font-semibold text-white transition-colors hover:bg-brand-2 disabled:opacity-60"
          >
            {submitting ? 'Signing in…' : 'Sign In'}
          </button>
        </form>

        <Link
          to="/"
          className="mt-6 block text-center text-sm text-ink-dim transition-colors hover:text-brand"
        >
          ← Back to portfolio
        </Link>
      </motion.div>
    </div>
  )
}

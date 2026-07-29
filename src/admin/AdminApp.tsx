import { isSupabaseConfigured } from '../lib/supabase'
import { useAuth } from '../lib/useAuth'
import { AdminLogin } from './AdminLogin'
import { AdminDashboard } from './AdminDashboard'

/**
 * Entry point for the /admin area. Gates the dashboard behind Supabase Auth:
 * shows the login form when signed out and the dashboard when signed in.
 */
export function AdminApp() {
  const { session, loading } = useAuth()

  if (!isSupabaseConfigured) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-bg px-6">
        <div className="max-w-md rounded-2xl border border-line bg-surface p-8 text-center">
          <h1 className="font-display text-2xl text-ink">Admin unavailable</h1>
          <p className="mt-3 text-sm text-ink-dim">
            Supabase is not configured. Add <code className="rounded bg-bg-alt px-1">VITE_SUPABASE_URL</code>{' '}
            and <code className="rounded bg-bg-alt px-1">VITE_SUPABASE_ANON_KEY</code> to your{' '}
            <code className="rounded bg-bg-alt px-1">.env</code> file, then restart the dev server.
          </p>
        </div>
      </div>
    )
  }

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-bg">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-line border-t-brand" />
      </div>
    )
  }

  return session ? <AdminDashboard session={session} /> : <AdminLogin />
}

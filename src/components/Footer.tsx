import { ArrowUp } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useSiteProfile } from '../lib/useSiteContent'

export function Footer() {
  const liveProfile = useSiteProfile()

  return (
    <footer className="border-t border-line bg-bg-alt py-8">
      <div className="container-full inner-wide flex flex-wrap items-center justify-between gap-3 text-sm text-ink-dim">
        <span>
          © {new Date().getFullYear()} {liveProfile.name} · {liveProfile.role}
        </span>
        <div className="flex items-center gap-5">
          <Link to="/admin" className="text-ink-dim/70 transition-colors hover:text-brand">
            Admin
          </Link>
          <a href="#home" className="flex items-center gap-1.5 transition-colors hover:text-brand">
            Back to top <ArrowUp size={16} />
          </a>
        </div>
      </div>
    </footer>
  )
}

import {
  CalendarDays,
  Crosshair,
  Database,
  FolderKanban,
  Handshake,
  Headphones,
  MessagesSquare,
  Share2,
  Target,
  Zap,
  type LucideProps,
} from 'lucide-react'
import type { ComponentType } from 'react'

// Registry of every icon referenced from the content data layer.
const registry: Record<string, ComponentType<LucideProps>> = {
  CalendarDays,
  Crosshair,
  Database,
  FolderKanban,
  Handshake,
  Headphones,
  MessagesSquare,
  Share2,
  Target,
  Zap,
}

interface IconProps extends LucideProps {
  name: string
}

/** Renders a lucide icon by name; falls back to nothing if unknown. */
export function Icon({ name, ...props }: IconProps) {
  const Cmp = registry[name]
  return Cmp ? <Cmp {...props} /> : null
}

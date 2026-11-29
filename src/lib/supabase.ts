import { createClient, type SupabaseClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined

/**
 * True only when both env vars are present. The public site is designed to work
 * without Supabase (falling back to seeded/static data), so components should
 * check this before calling the client.
 */
export const isSupabaseConfigured = Boolean(url && anonKey)

/**
 * The shared Supabase client, or null when env vars are missing. Using a nullable
 * client keeps the app from crashing at import time before you've added the key.
 */
export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(url!, anonKey!)
  : null

// ----- Shared row types -----

export interface ReviewRow {
  id: string
  name: string
  rating: number
  comment: string
  approved: boolean
  created_at: string
  deleted_at?: string | null
}

export interface MessageRow {
  id: string
  name: string
  email: string
  message: string
  read: boolean
  created_at: string
  deleted_at?: string | null
}

export interface SiteContentRow {
  key: string
  value: unknown
  updated_at: string
}

export interface ChatLogRow {
  id: string
  session_id: string
  visitor_message: string
  bot_reply: string
  matched_rule: string | null
  created_at: string
  deleted_at?: string | null
  ip_address?: string | null
  city?: string | null
  region?: string | null
  country?: string | null
  timezone?: string | null
  device_type?: string | null
  browser?: string | null
  os?: string | null
  screen_size?: string | null
}

export interface AppointmentRow {
  id: string
  client_name: string
  client_email: string
  service_interest: string
  preferred_date: string
  preferred_time: string
  timezone: string
  notes: string
  status: 'pending' | 'confirmed' | 'completed' | 'cancelled'
  created_at: string
  deleted_at?: string | null
}

export interface ClientRow {
  id: string
  name: string
  company: string
  email: string
  rate: string
  status: 'active' | 'paused' | 'completed'
  notes: string
  created_at: string
  deleted_at?: string | null
}

export interface VaTaskRow {
  id: string
  title: string
  client_name: string
  priority: 'low' | 'medium' | 'high'
  due_date: string
  completed: boolean
  created_at: string
  deleted_at?: string | null
}

export interface InvoiceRow {
  id: string
  invoice_number: string
  client_name: string
  client_email: string
  description: string
  amount: number
  currency: string
  due_date: string
  status: 'draft' | 'sent' | 'paid'
  created_at: string
  deleted_at?: string | null
}

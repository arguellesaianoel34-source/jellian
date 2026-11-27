import { useEffect, useState } from 'react'
import { profile, services } from '../data/content'
import { isSupabaseConfigured, supabase } from './supabase'

export interface EditableProfile {
  name: string
  firstName: string
  role: string
  location: string
  email: string
  phone: string
  summary: string
  welcomeMessage: string
}

export interface ChatAutomationRule {
  id: string
  label: string
  keywords: string
  reply: string
  openForm: boolean
  enabled: boolean
}

export interface EditableChatAutomation {
  greetingMessage: string
  fallbackReply: string
  confirmationReply: string
  rules: ChatAutomationRule[]
}

export const defaultEditableProfile: EditableProfile = {
  name: profile.name,
  firstName: profile.firstName,
  role: profile.role,
  location: profile.location,
  email: profile.email,
  phone: profile.phone,
  summary: profile.summary,
  welcomeMessage: profile.welcomeMessage,
}

export const defaultChatAutomation: EditableChatAutomation = {
  greetingMessage: `Hi there! 👋 I'm ${profile.firstName}'s virtual assistant chat. How can I help you today?`,
  fallbackReply:
    "Thanks for reaching out! I can answer questions about my services, tools, or experience—or you can send a direct message below and I'll reply to your email.",
  confirmationReply:
    "Got it! Your message has been sent — I'll get back to you soon.",
  rules: [
    {
      id: 'rule-services',
      label: 'Services',
      keywords: 'service, offer, help, admin, calendar, email, social media, lead',
      reply: `I offer ${services.map((s) => s.title).join(', ')}. Would you like to share what tasks you need help with?`,
      openForm: false,
      enabled: true,
    },
    {
      id: 'rule-tools',
      label: 'Tools & CRM',
      keywords: 'tool, crm, software, hubspot, gohighlevel, apollo, canva, slack, google',
      reply:
        'I work daily with HubSpot, GoHighLevel, Apollo.io, Google Workspace, Microsoft Office, Canva, Slack, Zoom, and social media scheduling tools.',
      openForm: false,
      enabled: true,
    },
    {
      id: 'rule-experience',
      label: 'Experience',
      keywords: 'experience, year, background, resume, cv, history',
      reply:
        'I have 5+ years of experience supporting businesses in administrative operations, customer service, lead generation, CRM workflows, and social media. You can also download my full resume from the top of the page!',
      openForm: false,
      enabled: true,
    },
    {
      id: 'rule-hire',
      label: 'Hire & Rates',
      keywords: 'hire, rate, price, cost, available, availability, book, schedule, work together',
      reply: `I'd love to support your business! Share your details below (project scope, hours, or timeline) and I'll reply directly at ${profile.email}.`,
      openForm: true,
      enabled: true,
    },
    {
      id: 'rule-contact',
      label: 'Direct Message',
      keywords: 'message, contact, email, phone, call, reach',
      reply:
        'Sure! Fill in your name, email, and message below and it will go straight to my inbox.',
      openForm: true,
      enabled: true,
    },
  ],
}

let cachedProfile: EditableProfile | null = null
let pendingFetch: Promise<EditableProfile> | null = null
const listeners = new Set<(p: EditableProfile) => void>()

function mergeProfile(raw: unknown): EditableProfile {
  if (!raw || typeof raw !== 'object') return defaultEditableProfile
  const obj = raw as Partial<Record<keyof EditableProfile, unknown>>
  const pick = (key: keyof EditableProfile) =>
    typeof obj[key] === 'string' && obj[key]!.trim().length > 0
      ? (obj[key] as string)
      : defaultEditableProfile[key]

  return {
    name: pick('name'),
    firstName: pick('firstName'),
    role: pick('role'),
    location: pick('location'),
    email: pick('email'),
    phone: pick('phone'),
    summary: pick('summary'),
    welcomeMessage: pick('welcomeMessage'),
  }
}

export function setCachedProfile(next: EditableProfile) {
  cachedProfile = next
  listeners.forEach((fn) => fn(next))
}

async function loadProfileOnce(): Promise<EditableProfile> {
  if (cachedProfile) return cachedProfile
  if (!isSupabaseConfigured || !supabase) {
    cachedProfile = defaultEditableProfile
    return cachedProfile
  }
  if (!pendingFetch) {
    pendingFetch = (async () => {
      try {
        const { data } = await supabase
          .from('site_content')
          .select('value')
          .eq('key', 'profile')
          .maybeSingle()
        const merged = mergeProfile(data?.value)
        cachedProfile = merged
        return merged
      } catch {
        return defaultEditableProfile
      } finally {
        pendingFetch = null
      }
    })()
  }
  return pendingFetch
}

/**
 * Returns the live portfolio profile, merging any overrides stored in
 * Supabase `site_content` (key = "profile") over the static defaults.
 */
export function useSiteProfile() {
  const [data, setData] = useState<EditableProfile>(
    () => cachedProfile ?? defaultEditableProfile,
  )

  useEffect(() => {
    listeners.add(setData)
    loadProfileOnce().then((loaded) => setData(loaded))
    return () => {
      listeners.delete(setData)
    }
  }, [])

  return {
    ...data,
    phoneHref: data.phone.replace(/[^\d+]/g, '') || profile.phoneHref,
  }
}

let cachedAutomation: EditableChatAutomation | null = null
let pendingAutomationFetch: Promise<EditableChatAutomation> | null = null
const automationListeners = new Set<(a: EditableChatAutomation) => void>()

function mergeAutomation(raw: unknown): EditableChatAutomation {
  if (!raw || typeof raw !== 'object') return defaultChatAutomation
  const obj = raw as Partial<EditableChatAutomation>
  const pickText = (val: unknown, fallback: string) =>
    typeof val === 'string' && val.trim().length > 0 ? val : fallback

  const rules = Array.isArray(obj.rules)
    ? obj.rules
        .filter((r): r is ChatAutomationRule => Boolean(r && typeof r === 'object'))
        .map((r, i) => ({
          id: typeof r.id === 'string' && r.id ? r.id : `rule-${i}`,
          label: typeof r.label === 'string' ? r.label : 'Rule',
          keywords: typeof r.keywords === 'string' ? r.keywords : '',
          reply: typeof r.reply === 'string' ? r.reply : '',
          openForm: Boolean(r.openForm),
          enabled: r.enabled !== false,
        }))
    : defaultChatAutomation.rules

  return {
    greetingMessage: pickText(obj.greetingMessage, defaultChatAutomation.greetingMessage),
    fallbackReply: pickText(obj.fallbackReply, defaultChatAutomation.fallbackReply),
    confirmationReply: pickText(obj.confirmationReply, defaultChatAutomation.confirmationReply),
    rules: rules.length > 0 ? rules : defaultChatAutomation.rules,
  }
}

export function setCachedChatAutomation(next: EditableChatAutomation) {
  cachedAutomation = next
  automationListeners.forEach((fn) => fn(next))
}

async function loadAutomationOnce(): Promise<EditableChatAutomation> {
  if (cachedAutomation) return cachedAutomation
  if (!isSupabaseConfigured || !supabase) {
    cachedAutomation = defaultChatAutomation
    return cachedAutomation
  }
  if (!pendingAutomationFetch) {
    pendingAutomationFetch = (async () => {
      try {
        const { data } = await supabase
          .from('site_content')
          .select('value')
          .eq('key', 'chat_automation')
          .maybeSingle()
        const merged = mergeAutomation(data?.value)
        cachedAutomation = merged
        return merged
      } catch {
        return defaultChatAutomation
      } finally {
        pendingAutomationFetch = null
      }
    })()
  }
  return pendingAutomationFetch
}

/**
 * Returns the live chat-support automation messages, merging any overrides
 * stored in Supabase `site_content` (key = "chat_automation") over defaults.
 */
export function useChatAutomationConfig(): EditableChatAutomation {
  const [data, setData] = useState<EditableChatAutomation>(
    () => cachedAutomation ?? defaultChatAutomation,
  )

  useEffect(() => {
    automationListeners.add(setData)
    loadAutomationOnce().then((loaded) => setData(loaded))
    return () => {
      automationListeners.delete(setData)
    }
  }, [])

  return data
}

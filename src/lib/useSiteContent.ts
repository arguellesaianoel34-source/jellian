import { useEffect, useState } from 'react'
import { profile, services, type Service } from '../data/content'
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
      keywords: 'service, services, offer, what do you do, what can you do, how can you help',
      reply: `I offer ${services.map((s) => s.title).join(', ')}. Which one do you need help with most?`,
      openForm: false,
      enabled: true,
    },
    {
      id: 'rule-tools',
      label: 'Tools & CRM',
      keywords: 'tool, tools, crm, software, tech stack, platform, hubspot, gohighlevel, ghl, apollo, canva, slack, google workspace, microsoft office',
      reply:
        'I work daily with **HubSpot CRM, GoHighLevel (GHL), Apollo.io, Shopify, Google Workspace, Microsoft Office, Meta Business Suite, Canva, Zoom, Slack, and Trello**. I also learn new tools quickly!',
      openForm: false,
      enabled: true,
    },
    {
      id: 'rule-experience',
      label: 'Experience',
      keywords: 'experience, years, background, history, work history, previous job, career',
      reply:
        'I have **5+ years of VA experience** across sales operations (Elev8 Matrix – Frylow), social media & admin (Reyes Royalty Construction), administrative support (Remote VA PH), and dispatch coordination (Razr Cleaning & Towing).',
      openForm: false,
      enabled: true,
    },
    {
      id: 'rule-hire',
      label: 'Hire & Rates',
      keywords: 'hire, rate, rates, price, pricing, cost, salary, fee, budget, hourly, monthly, trial, payment, wise, paypal',
      reply: `My rates are flexible based on **part-time or full-time** hours and task scope (paid trials are welcome too). Share your details below and I'll send a clear quote to your email!`,
      openForm: true,
      enabled: true,
    },
    {
      id: 'rule-contact',
      label: 'Direct Message',
      keywords: 'message, send a message, direct message, dm, reach out, get started, work together',
      reply:
        'Sure! Fill in your name, email, and message below and it will go straight to my inbox.',
      openForm: true,
      enabled: true,
    },
    {
      id: 'rule-availability',
      label: 'Availability',
      keywords: 'available, availability, full-time, part-time, hours, timezone, shift, est, pst, cst, aest, gmt, uk, us, australia, weekend, start date',
      reply:
        'Yes! I am available for **full-time or part-time** remote work (including flexible weekend coverage if needed). I am in Iloilo City (UTC+8) and adapt smoothly to **US, UK, or Australian** hours.',
      openForm: false,
      enabled: true,
    },
    {
      id: 'rule-interview',
      label: 'Book Interview',
      keywords: 'interview, discovery call, intro call, video call, zoom call, google meet, schedule a call, book a call, meeting',
      reply:
        "I'd love to hop on an interview or discovery call! Leave your name, email, and preferred date/timezone below and I'll send a calendar invite right over.",
      openForm: true,
      enabled: true,
    },
    {
      id: 'rule-calendar',
      label: 'Calendar & Email',
      keywords: 'calendar, inbox, email management, appointment, scheduling, schedule',
      reply:
        'I handle **Calendar & Email Management**—organizing your inbox, prioritizing urgent messages, booking appointments, and sending timely follow-ups so nothing slips through the cracks.',
      openForm: false,
      enabled: true,
    },
    {
      id: 'rule-customer-service',
      label: 'Customer Service',
      keywords: 'customer service, customer support, client support, phone calls, inbound, outbound, cold call, sms, tickets',
      reply:
        'I provide responsive **Customer Service** via phone, email, and SMS—handling inquiries, dispatch coordination, follow-ups, and keeping clients happy.',
      openForm: false,
      enabled: true,
    },
    {
      id: 'rule-lead-gen',
      label: 'Lead Generation',
      keywords: 'lead, leads, lead generation, prospecting, list building, outreach, pipeline',
      reply:
        'I handle **Lead Generation & Prospecting** using tools like Apollo.io and CRM workflows in HubSpot/GoHighLevel to keep your sales pipeline clean and growing.',
      openForm: false,
      enabled: true,
    },
    {
      id: 'rule-real-estate',
      label: 'Real Estate VA',
      keywords: 'real estate, realtor, property, broker, listing, mls, zillow',
      reply:
        '**Real Estate Support** is one of my specialties—handling CRM updates (HubSpot/GoHighLevel), lead follow-ups, appointment setting, and calendar coordination.',
      openForm: false,
      enabled: true,
    },
    {
      id: 'rule-ecommerce',
      label: 'E-commerce',
      keywords: 'ecommerce, e-commerce, shopify, store, orders, products, online shop',
      reply:
        'I support **Shopify & e-commerce** stores with customer service (email/SMS), order follow-ups, admin tracking, and social media management.',
      openForm: false,
      enabled: true,
    },
    {
      id: 'rule-social',
      label: 'Social Media',
      keywords: 'social media, instagram, facebook, tiktok, content, posting, meta business',
      reply:
        'I manage **Social Media** using Meta Business Suite and Canva—handling content scheduling, graphics, and community engagement to keep your brand active.',
      openForm: false,
      enabled: true,
    },
    {
      id: 'rule-communication',
      label: 'Communication',
      keywords: 'english, fluent, language, communication, spoken, written, accent',
      reply:
        'I have strong **written and spoken English** skills, with 5+ years handling US and international client emails, phone calls, SMS follow-ups, and executive coordination.',
      openForm: false,
      enabled: true,
    },
    {
      id: 'rule-resume-setup',
      label: 'Resume & Setup',
      keywords: 'resume, cv, pdf, laptop, internet, wifi, wfh, home office, backup, equipment',
      reply:
        'You can view my interactive **Resume Sheet** or download the PDF from the button at the top of the page. I also work from a dedicated home office with a reliable laptop and backup internet.',
      openForm: false,
      enabled: true,
    },
    {
      id: 'rule-how-are-you',
      label: 'How Are You',
      keywords: "how are you, how are u, how's it going, how is your day, how's your day, doing today, what's up, how do you do",
      reply:
        "I'm doing great, thank you for asking! 😊 How is your day going? Let me know how I can help with your VA or business needs.",
      openForm: false,
      enabled: true,
    },
    {
      id: 'rule-nice-to-meet',
      label: 'Nice to Meet You',
      keywords: 'nice to meet you, pleasure to meet, glad to meet, good to meet',
      reply:
        "Nice to meet you too! 😊 I'm Jelian Grace, a General Virtual Assistant with 5+ years of experience. What brings you here today?",
      openForm: false,
      enabled: true,
    },
    {
      id: 'rule-bot-check',
      label: 'Bot or Real Person',
      keywords: 'are you a bot, are you ai, real person, human, chatbot, automated, robot',
      reply:
        "I'm Jelian Grace's automated chat assistant! I can answer questions about my services, tools, and experience right away—or you can send a direct message below and I'll reply personally.",
      openForm: false,
      enabled: true,
    },
    {
      id: 'rule-quick-question',
      label: 'Can I Ask a Question',
      keywords: 'can i ask, have a question, quick question, question for you, may i ask',
      reply:
        'Of course! Go ahead and ask me anything—about my services, tools, rates, availability, or past experience.',
      openForm: false,
      enabled: true,
    },
    {
      id: 'rule-about-me',
      label: 'About Me',
      keywords: 'who are you, about you, about yourself, tell me about yourself, introduce yourself, bio',
      reply:
        "I'm **Jelian Grace Dela Cruz**, a detail-oriented General Virtual Assistant with 5+ years of experience in admin support, customer service, CRM management, lead generation, and social media!",
      openForm: false,
      enabled: true,
    },
    {
      id: 'rule-online-status',
      label: 'Online Status',
      keywords: 'are you online, are you there, anyone there, free right now, anybody there',
      reply:
        "Yes, I'm right here! 👋 Feel free to ask a question or leave a quick message below and I'll get back to you promptly.",
      openForm: false,
      enabled: true,
    },
    {
      id: 'rule-thanks',
      label: 'Thank You',
      keywords: 'thank you, thanks, ty, appreciate it, very helpful, awesome, great help',
      reply:
        "You're very welcome! 😊 Let me know if you need anything else, or send me a direct message anytime.",
      openForm: false,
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

// ----- Portfolio CMS (Services, Samples/Case Studies, Certifications, Availability) -----

export interface EditableService extends Service {
  id: string
  packageTag?: string
  enabled: boolean
}

export interface PortfolioSample {
  id: string
  title: string
  category: string
  client: string
  outcome: string
  summary: string
  tools: string[]
}

export interface CertificationItem {
  id: string
  title: string
  issuer: string
  year: string
}

export interface AvailabilitySettings {
  acceptingClients: boolean
  statusLabel: string
  workingHours: string
  timezone: string
  weeklyDays: string
  bookingNote: string
}

export interface EditablePortfolioCMS {
  services: EditableService[]
  samples: PortfolioSample[]
  certifications: CertificationItem[]
  availability: AvailabilitySettings
}

export const defaultPortfolioCMS: EditablePortfolioCMS = {
  services: services.map((s, i) => ({
    ...s,
    id: `svc-${i + 1}`,
    packageTag: i === 0 ? 'Most Requested' : undefined,
    enabled: true,
  })),
  samples: [
    {
      id: 'sample-1',
      title: 'B2B Lead Pipeline & CRM Automation',
      category: 'CRM & Lead Gen',
      client: 'Elev8 Matrix – Frylow',
      outcome: '35% faster follow-up & clean pipeline tracking',
      summary:
        'Built and maintained prospect lists in Apollo.io, configured automated follow-up sequences in HubSpot & GoHighLevel, and managed daily discovery call scheduling.',
      tools: ['HubSpot CRM', 'GoHighLevel', 'Apollo.io'],
    },
    {
      id: 'sample-2',
      title: 'Executive Inbox Zero & Calendar System',
      category: 'Admin & Calendar',
      client: 'Remote VA PH Clients',
      outcome: '10+ hours saved weekly for founders',
      summary:
        'Implemented color-coded inbox triage, canned response templates, and multi-timezone calendar coordination across Google Workspace and Microsoft 365.',
      tools: ['Google Workspace', 'Calendly', 'Slack'],
    },
    {
      id: 'sample-3',
      title: 'Multi-Channel Social & Content Calendar',
      category: 'Social Media',
      client: 'Reyes Royalty Construction',
      outcome: 'Consistent 4x/week posting & faster DM replies',
      summary:
        'Designed branded graphics in Canva, scheduled weekly posts via Meta Business Suite, and handled incoming client inquiries across Facebook & Instagram.',
      tools: ['Canva', 'Meta Business Suite', 'CapCut'],
    },
    {
      id: 'sample-4',
      title: 'E-Commerce Order & Customer Support Desk',
      category: 'E-Commerce & Support',
      client: 'Shopify Store Operations',
      outcome: '98% on-time ticket & order resolution',
      summary:
        'Managed Shopify product listings, inventory updates, shipping status notifications, and empathetic customer email/chat support.',
      tools: ['Shopify', 'Zendesk', 'Excel'],
    },
  ],
  certifications: [
    {
      id: 'cert-1',
      title: 'HubSpot Inbound Sales & CRM Certification',
      issuer: 'HubSpot Academy',
      year: '2025',
    },
    {
      id: 'cert-2',
      title: 'GoHighLevel (GHL) Workflow & Funnel Operations',
      issuer: 'GHL Specialist Training',
      year: '2025',
    },
    {
      id: 'cert-3',
      title: 'Google Workspace Executive Productivity',
      issuer: 'Google Cloud Skills',
      year: '2024',
    },
  ],
  availability: {
    acceptingClients: true,
    statusLabel: 'Available for Full-Time & Part-Time Remote Roles',
    workingHours: 'Flexible — US (EST/PST), UK (GMT) & AU (AEST) overlap',
    timezone: 'Asia/Manila (UTC+8)',
    weeklyDays: 'Monday – Friday (Weekend coverage on request)',
    bookingNote: 'Book a free 20-minute discovery call to discuss your workflow, tools, and hours needed.',
  },
}

let cachedPortfolioCMS: EditablePortfolioCMS | null = null
let pendingPortfolioCMSFetch: Promise<EditablePortfolioCMS> | null = null
const portfolioCMSListeners = new Set<(c: EditablePortfolioCMS) => void>()

function mergePortfolioCMS(raw: unknown): EditablePortfolioCMS {
  if (!raw || typeof raw !== 'object') return defaultPortfolioCMS
  const obj = raw as Partial<EditablePortfolioCMS>
  return {
    services:
      Array.isArray(obj.services) && obj.services.length > 0
        ? obj.services
        : defaultPortfolioCMS.services,
    samples:
      Array.isArray(obj.samples) && obj.samples.length > 0
        ? obj.samples
        : defaultPortfolioCMS.samples,
    certifications:
      Array.isArray(obj.certifications) && obj.certifications.length > 0
        ? obj.certifications
        : defaultPortfolioCMS.certifications,
    availability: {
      ...defaultPortfolioCMS.availability,
      ...(obj.availability && typeof obj.availability === 'object' ? obj.availability : {}),
    },
  }
}

export function setCachedPortfolioCMS(next: EditablePortfolioCMS) {
  cachedPortfolioCMS = next
  portfolioCMSListeners.forEach((fn) => fn(next))
}

async function loadPortfolioCMSOnce(): Promise<EditablePortfolioCMS> {
  if (cachedPortfolioCMS) return cachedPortfolioCMS
  if (!isSupabaseConfigured || !supabase) {
    cachedPortfolioCMS = defaultPortfolioCMS
    return cachedPortfolioCMS
  }
  if (!pendingPortfolioCMSFetch) {
    pendingPortfolioCMSFetch = (async () => {
      try {
        const { data } = await supabase
          .from('site_content')
          .select('value')
          .eq('key', 'portfolio_cms')
          .maybeSingle()
        const merged = mergePortfolioCMS(data?.value)
        cachedPortfolioCMS = merged
        return merged
      } catch {
        return defaultPortfolioCMS
      } finally {
        pendingPortfolioCMSFetch = null
      }
    })()
  }
  return pendingPortfolioCMSFetch
}

/**
 * Returns live Services, Portfolio Samples, Certifications, and Availability
 * from Supabase `site_content` (key = "portfolio_cms") with static defaults.
 */
export function usePortfolioCMS(): EditablePortfolioCMS {
  const [data, setData] = useState<EditablePortfolioCMS>(
    () => cachedPortfolioCMS ?? defaultPortfolioCMS,
  )

  useEffect(() => {
    portfolioCMSListeners.add(setData)
    loadPortfolioCMSOnce().then((loaded) => setData(loaded))
    return () => {
      portfolioCMSListeners.delete(setData)
    }
  }, [])

  return data
}

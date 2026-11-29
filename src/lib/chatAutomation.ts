import { education, experience, services, skills, tools } from '../data/content'
import {
  defaultChatAutomation,
  type ChatAutomationRule,
  type EditableChatAutomation,
  type EditableProfile,
} from './useSiteContent'

export interface ChatTurn {
  sender: 'assistant' | 'user'
  text: string
}

export interface AutomationReply {
  text: string
  openForm?: boolean
  matchedRule?: string
  suggestedPrompts?: string[]
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function getSuggestedPrompts(rules: ChatAutomationRule[]): string[] {
  return rules
    .filter((r) => r.enabled && r.label.trim().length > 0)
    .slice(0, 4)
    .map((r) => r.label)
}

function escapeRegExp(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

function scoreRule(query: string, rule: ChatAutomationRule): number {
  const keywords = rule.keywords
    .split(',')
    .map((k) => k.trim().toLowerCase())
    .filter(Boolean)

  let score = 0
  for (const kw of keywords) {
    const wordBoundary = new RegExp(`\\b${escapeRegExp(kw)}\\b`, 'i')
    if (wordBoundary.test(query)) {
      score += kw.length * 2
    } else if (query.includes(kw)) {
      score += kw.length
    }
  }
  if (rule.label && query === rule.label.toLowerCase()) {
    score += 100
  } else if (rule.label && query.includes(rule.label.toLowerCase())) {
    score += rule.label.length * 2
  }
  return score
}

function lastAssistantText(history: ChatTurn[]): string {
  return (
    [...history].reverse().find((m) => m.sender === 'assistant')?.text.toLowerCase() ?? ''
  )
}

function matchToolsInQuery(q: string): string[] {
  return tools.filter((t) => {
    const base = t.toLowerCase().replace(/\s*\(.*?\)/g, '').trim()
    return (
      q.includes(base) ||
      (base.includes('gohighlevel') && /\b(ghl|go ?high ?level)\b/.test(q)) ||
      (base.includes('apollo') && /\bapollo\b/.test(q)) ||
      (base.includes('google workspace') && /\b(google workspace|gsuite|g suite|google docs|google sheets|gmail|google drive)\b/.test(q)) ||
      (base.includes('microsoft') && /\b(excel|word|outlook|ms office|microsoft)\b/.test(q)) ||
      (base.includes('meta') && /\b(meta|facebook business|instagram)\b/.test(q))
    )
  })
}

function matchServiceInQuery(q: string) {
  if (/\b(what services|all services|services do you)\b/.test(q)) return undefined
  return services.find((s) => {
    const title = s.title.toLowerCase()
    return (
      q.includes(title) ||
      (title.includes('calendar') && /\b(calendar|inbox|appointment|schedule|scheduling|email management|manage.*email)\b/.test(q)) ||
      (title.includes('customer') && /\b(customer service|customer support|client support|sms|tickets|inbound|outbound|cold call|phone support|answer calls)\b/.test(q)) ||
      (title.includes('lead') && /\b(lead gen|lead generation|prospect|prospecting|list building|outreach)\b/.test(q)) ||
      (title.includes('crm') && /\b(crm|data entry|pipeline|database)\b/.test(q)) ||
      (title.includes('social') && /\b(social media|instagram|facebook|tiktok|content|posting)\b/.test(q)) ||
      (title.includes('administrative') && /\b(admin|administrative|document|operations|virtual assistant)\b/.test(q))
    )
  })
}

function matchJobInQuery(q: string) {
  return experience.find(
    (job) =>
      q.includes(job.org.toLowerCase().split('·')[0].trim()) ||
      q.includes(job.role.toLowerCase()) ||
      (q.includes('elev8') && job.org.toLowerCase().includes('elev8')) ||
      (q.includes('frylow') && job.org.toLowerCase().includes('frylow')) ||
      (q.includes('reyes') && job.org.toLowerCase().includes('reyes')) ||
      (q.includes('razr') && job.org.toLowerCase().includes('razr')) ||
      (q.includes('remote va') && job.org.toLowerCase().includes('remote va')) ||
      (q.includes('dispatch') && job.role.toLowerCase().includes('dispatch')) ||
      (q.includes('sales operations') && job.role.toLowerCase().includes('sales operations')),
  )
}

// ─── Main Router ──────────────────────────────────────────────────────────────

/**
 * Context-aware conversational router.
 * Uses user input + conversation history to reply consistently in first-person
 * as Jelian Grace's portfolio assistant.
 */
export function runChatAutomation(
  input: string,
  profile: Pick<
    EditableProfile,
    'name' | 'firstName' | 'role' | 'email' | 'phone' | 'location' | 'summary'
  >,
  config: EditableChatAutomation = defaultChatAutomation,
  history: ChatTurn[] = [],
): AutomationReply {
  const raw = input.trim()
  const q = raw.toLowerCase()
  const prompts = getSuggestedPrompts(config.rules)
  const lastBot = lastAssistantText(history)

  // ── 0. Empty / Greetings ──────────────────────────────────────────────────
  if (!q || /^(hi+|hello|hey+|good\s*(morning|afternoon|evening|day)|kumusta|howdy|greetings|yo|sup)\b[!.\s]*$/.test(q)) {
    return {
      text: config.greetingMessage,
      suggestedPrompts: prompts,
    }
  }

  // ── 0b. Bye ───────────────────────────────────────────────────────────────
  if (/^(bye|goodbye|see you|ciao|later|take care|ttyl)\b/.test(q)) {
    return {
      text: `Thanks for visiting! Feel free to reach out anytime. Have a great day! 👋`,
      suggestedPrompts: prompts,
    }
  }

  // ── 0c. Affirmative follow-up (skip if user is saying "ok thanks") ────────
  if (
    !/\b(thank|thanks|ty|appreciate)\b/.test(q) &&
    /^(yes|yeah|yep|yup|sure|ok|okay|alright|sounds good|definitely|please|let's do it|i would|go ahead|of course|absolutely|why not)\b/.test(
      q,
    )
  ) {
    if (
      lastBot.includes('send') ||
      lastBot.includes('message') ||
      lastBot.includes('inbox') ||
      lastBot.includes('quote') ||
      lastBot.includes('discuss') ||
      lastBot.includes('call') ||
      lastBot.includes('?')
    ) {
      return {
        text: `Awesome! Please share your name, email, and a quick note below—I'll get back to you right away.`,
        openForm: true,
        suggestedPrompts: ['Services', 'Tools & CRM', 'Full-time or Part-time?'],
      }
    }
    return {
      text: `Great! What would you like to check next—my services, tools, availability, or sending a quick message?`,
      suggestedPrompts: prompts,
    }
  }

  // ── 0d. Negative / just browsing ──────────────────────────────────────────
  if (/^(no|nope|nah|not now|maybe later|just looking|just browsing|not yet)\b/.test(q)) {
    return {
      text: `No problem at all! Take your time exploring the portfolio, and feel free to ask if anything comes up.`,
      suggestedPrompts: ['Services', 'Experience', 'Tools & CRM'],
    }
  }

  // ── 0e. "Tell me more" / follow-up elaboration ─────────────────────────────
  if (/^(tell me more|more details|elaborate|explain|what else|go on|more info|details)\b/.test(q)) {
    if (lastBot.includes('services') || lastBot.includes('offer')) {
      const detailed = services.map((s) => `• **${s.title}**: ${s.description}`).join('\n')
      return {
        text: `Here's a closer look at each service:\n\n${detailed}\n\nWhich of these would help your team most?`,
        suggestedPrompts: ['Tools & CRM', 'Hire & Rates', 'Send a Message'],
      }
    }
    if (lastBot.includes('work history') || lastBot.includes('experience') || lastBot.includes('elev8')) {
      const latest = experience[0]
      return {
        text: `In my most recent role as **${latest.role}** at **${latest.org}** (${latest.period}):\n\n${latest.bullets.map((b) => `• ${b}`).join('\n')}\n\nWant to check my other roles or open the full Resume Sheet?`,
        suggestedPrompts: ['Reyes Royalty', 'Razr Cleaning', 'Send a Message'],
      }
    }
    if (lastBot.includes('tool') || lastBot.includes('toolkit')) {
      return {
        text: `I use **HubSpot & GoHighLevel** for CRM pipelines, **Apollo.io** for lead prospecting, **Shopify** for e-commerce support, and **Google Workspace / Microsoft Office / Slack / Trello** for daily operations. Is there a specific tool your team uses?`,
        suggestedPrompts: ['Services', 'Hire & Rates', 'Send a Message'],
      }
    }
    return {
      text: `${profile.summary}\n\nWould you like to see my services, work history, or send a direct message?`,
      suggestedPrompts: prompts,
    }
  }

  // ── 1. Exact match to an enabled admin Switch rule label (chip click) ─────
  const exactRule = config.rules.find(
    (r) => r.enabled && r.reply.trim() && r.label.toLowerCase() === q,
  )
  if (exactRule) {
    return {
      text: exactRule.reply,
      openForm: exactRule.openForm,
      matchedRule: exactRule.label,
      suggestedPrompts: prompts,
    }
  }

  // ── 2. Interview / Discovery Call / Meeting (before tool/availability checks)
  if (
    /\b(interview|discovery call|intro call|video call|zoom call|google meet|hop on a call|schedule a call|book a call|set up a call|meeting|chat on zoom)\b/.test(
      q,
    )
  ) {
    return {
      text: `I'd love to hop on an interview or quick discovery call! Please leave your name, email, and preferred date/timezone below and I'll send a calendar invite right over.`,
      openForm: true,
      suggestedPrompts: ['Full-time or Part-time?', 'Hire & Rates', 'Experience'],
    }
  }

  // ── 3. Direct contact info (strictly contact-seeking phrases) ─────────────
  if (
    /\b(what('?s| is) your (email|phone|number)|email address|phone number|contact info|contact details|how (can|do) i (contact|reach)|reach you|whatsapp|viber)\b/.test(
      q,
    ) ||
    /^(email|phone|contact)\??$/.test(q)
  ) {
    return {
      text: `You can reach me directly at:\n📧 **${profile.email}**\n📱 **${profile.phone}**\n\nOr send a quick message right here below!`,
      openForm: true,
      suggestedPrompts: ['Services', 'Hire & Rates'],
    }
  }

  // ── 4. Multi-intent check: Availability + Rates asked together ────────────
  const asksAvailability = /\b(availab|full[- ]?time|part[- ]?time|hours|timezone|time zone|shift|start|est|pst|cst|mst|aest|gmt|uk|us|australia|weekend|weekends|open for work)\b/.test(q)
  const asksRates = /\b(rate|rates|price|pricing|cost|salary|fee|charge|how much|budget|hourly|monthly|per hour|compensation|pay|payment|wise|paypal|trial)\b/.test(q)

  if (asksAvailability && asksRates) {
    return {
      text: `I'm available for both **part-time and full-time** remote roles and adapt easily to US (EST/PST), AU, or UK hours.\n\nMy rates depend on your weekly hours and scope of tasks. Share your details below and I'll send a tailored quote right to your inbox!`,
      openForm: true,
      suggestedPrompts: ['Services', 'Experience', 'Tools & CRM'],
    }
  }

  if (asksAvailability) {
    return {
      text: `Yes! I'm available for **full-time or part-time** remote work (and flexible with weekend coverage if needed). I'm based in ${profile.location} (UTC+8) and work smoothly with **US (EST/PST/CST), UK, or Australian** timezones. What schedule works best for your team?`,
      suggestedPrompts: ['Book an Interview', 'Hire & Rates', 'Services'],
    }
  }

  if (asksRates) {
    return {
      text: `My rates are flexible and depend on whether you need **part-time or full-time** support and the tasks involved (with paid trial options available). Share a quick overview below and I'll reply with a clear quote!`,
      openForm: true,
      suggestedPrompts: ['Full-time or Part-time?', 'Services', 'Experience'],
    }
  }

  // ── 5. Specific tool + service combo ──────────────────────────────────────
  const matchedTools = matchToolsInQuery(q)
  const matchedService = matchServiceInQuery(q)
  if (matchedTools.length > 0 && matchedService) {
    return {
      text: `Yes! I handle **${matchedService.title}** (${matchedService.description.charAt(0).toLowerCase() + matchedService.description.slice(1)}) and work regularly with **${matchedTools.join(', ')}**.\n\nWould you like to share what your daily workflow looks like?`,
      suggestedPrompts: ["Yes, let's connect", 'Hire & Rates', 'Experience'],
    }
  }

  // ── 5b. Strong keyword match against Admin-configured Switch rules ────────
  // Checked before generic portfolio handlers so answers stored/edited in
  // Admin → Automation are picked first based on what the user asks.
  let bestAdminRule: ChatAutomationRule | null = null
  let bestAdminScore = 0
  for (const rule of config.rules) {
    if (!rule.enabled || !rule.reply.trim()) continue
    const score = scoreRule(q, rule)
    if (score > bestAdminScore) {
      bestAdminScore = score
      bestAdminRule = rule
    }
  }
  if (bestAdminRule && bestAdminScore >= 6) {
    return {
      text: bestAdminRule.reply,
      openForm: bestAdminRule.openForm,
      matchedRule: bestAdminRule.label,
      suggestedPrompts: prompts,
    }
  }

  // ── 6. General lists: Services / Tools / Skills / Experience ──────────────
  if (/\b(what services|all services|services do you|what can you do|what do you do|your services|list of services)\b/.test(q)) {
    const list = services.map((s) => `• **${s.title}**`).join('\n')
    return {
      text: `Here are the core services I offer:\n\n${list}\n\nWhich one do you need help with most?`,
      suggestedPrompts: services.slice(0, 4).map((s) => s.title),
    }
  }

  if (/\b(what tools|all tools|tech stack|software|platform|apps? you use|tools you know|technology)\b/.test(q)) {
    return {
      text: `My daily toolkit includes: **${tools.join(', ')}**. I also learn new tools quickly if your team uses something custom!`,
      suggestedPrompts: ['Services', 'Experience', 'Hire & Rates'],
    }
  }

  if (/\b(skills|skill set|what are your skills|competencies|expertise|strengths|specialties)\b/.test(q)) {
    return {
      text: `My core skills include: **${skills.slice(0, 8).join(', ')}**, and more—backed by 5+ years of hands-on VA experience. Which skill matters most for your role?`,
      suggestedPrompts: ['Services', 'Experience', 'Tools & CRM', 'Hire & Rates'],
    }
  }

  if (/\b(recent|latest|current)\s*(job|role|work|experience)\b/.test(q)) {
    const latest = experience[0]
    return {
      text: `Most recently, I served as **${latest.role}** at **${latest.org}** (${latest.period}):\n\n${latest.bullets.map((b) => `• ${b}`).join('\n')}\n\nWant to hear about my other roles too?`,
      suggestedPrompts: ['Experience', 'Tools & CRM', 'Hire & Rates'],
    }
  }

  if (/\b(work history|experience|background|past work|previous jobs|career|roles|where have you worked)\b/.test(q) && !/\bhow many years\b/.test(q)) {
    const list = experience.map((e) => `• **${e.role}** — ${e.org.split('·')[0].trim()} (${e.period})`).join('\n')
    return {
      text: `Here's my work history:\n\n${list}\n\nAsk about any role for full details!`,
      suggestedPrompts: experience.map((e) => e.org.split('·')[0].trim()).slice(0, 4),
    }
  }

  // ── 7. English / Communication / Remote setup / References ────────────────
  if (/\b(english|language|speak|communication|fluent|accent|written)\b/.test(q)) {
    return {
      text: `I have strong **written and spoken English** communication skills, with 5+ years handling US and international client emails, phone calls, SMS follow-ups, and executive coordination.`,
      suggestedPrompts: ['Experience', 'Services', 'Send a Message'],
    }
  }

  if (/\b(laptop|internet|wifi|setup|equipment|computer|power|backup|home office|wfh)\b/.test(q)) {
    return {
      text: `I work from a dedicated remote home office with a reliable laptop, high-speed internet, and backup connectivity so daily operations stay uninterrupted.`,
      suggestedPrompts: ['Full-time or Part-time?', 'Hire & Rates', 'Send a Message'],
    }
  }

  if (/\b(portfolio|sample|samples|work sample|references|testimonial|reviews?)\b/.test(q)) {
    return {
      text: `You can check client feedback in the **Client Reviews** section on this page, explore my past roles under **Experience**, or open my full **Resume Sheet** from the top button!`,
      suggestedPrompts: ['Experience', 'Services', 'Send a Message'],
    }
  }

  // ── 8. Identity / about ───────────────────────────────────────────────────
  if (/\b(who are you|your name|about you|about yourself|introduce|bio|tell me about)\b/.test(q)) {
    return {
      text: `I'm **${profile.name}**, a ${profile.role} based in ${profile.location}. ${profile.summary}\n\nWhat kind of support are you looking for?`,
      suggestedPrompts: ['Services', 'Experience', 'Tools & CRM', 'Hire & Rates'],
    }
  }

  // ── 9. Industry-specific: Real estate & E-commerce ────────────────────────
  if (/\b(real estate|realtor|property|broker|listing|mls|zillow)\b/.test(q)) {
    return {
      text: `Yes! **Real Estate Support** is one of my specialties—handling CRM updates (HubSpot/GoHighLevel), lead follow-ups, appointment setting, and calendar coordination. Want to discuss your pipeline?`,
      suggestedPrompts: ["Yes, let's connect", 'Tools & CRM', 'Hire & Rates'],
    }
  }

  if (/\b(ecommerce|e-commerce|shopify|store|orders|products|amazon|etsy|online shop)\b/.test(q)) {
    return {
      text: `Yes! I work with **Shopify** and e-commerce workflows—handling customer support via email/SMS, order follow-ups, and social media management. What daily tasks do you need covered?`,
      suggestedPrompts: ["Yes, let's connect", 'Hire & Rates'],
    }
  }

  // ── 10. Pain-point keywords ───────────────────────────────────────────────
  if (/\b(overwhelmed|busy|stressed|behind|need help|too many emails|drowning|overloaded|chaotic|disorganized)\b/.test(q)) {
    return {
      text: `That's exactly where I help most! I can take over your inbox, calendar scheduling, CRM cleanup, and daily admin so you can focus on growing your business. Which area takes up most of your time right now?`,
      suggestedPrompts: ['Calendar & Email', 'CRM & Data Management', 'Send a Message'],
    }
  }

  // ── 11. Specific tool ─────────────────────────────────────────────────────
  if (matchedTools.length > 0) {
    const others = tools.filter((t) => !matchedTools.includes(t)).slice(0, 4).join(', ')
    return {
      text: `Yes! I use **${matchedTools.join(', ')}** regularly, along with ${others}. Is ${matchedTools[0]} part of your current workflow?`,
      suggestedPrompts: ["Yes, let's connect", 'Services', 'Hire & Rates'],
    }
  }

  // ── 12. Specific company / past role ──────────────────────────────────────
  const matchedJob = matchJobInQuery(q)
  if (matchedJob) {
    const bullets = matchedJob.bullets.map((b) => `• ${b}`).join('\n')
    return {
      text: `At **${matchedJob.org}** (${matchedJob.period}), I worked as **${matchedJob.role}**:\n\n${bullets}\n\nWould you like similar support for your team?`,
      suggestedPrompts: ["Yes, let's connect", 'Tools & CRM', 'Hire & Rates'],
    }
  }

  // ── 13. Specific service ──────────────────────────────────────────────────
  if (matchedService && !q.includes('tool')) {
    return {
      text: `For **${matchedService.title}**: ${matchedService.description}\n\nWould you like to share what tasks you need covered?`,
      suggestedPrompts: ["Yes, let's connect", 'Tools & CRM', 'Hire & Rates'],
    }
  }

  // ── 14. Specific skill ────────────────────────────────────────────────────
  const matchedSkill = skills.find((sk) => {
    const lower = sk.toLowerCase()
    return (
      q.includes(lower) ||
      (lower.includes('bookkeeping') && q.includes('bookkeep')) ||
      (lower.includes('executive') && q.includes('executive')) ||
      (lower.includes('coordination') && q.includes('coordinat')) ||
      (lower.includes('appointment') && q.includes('appointment')) ||
      (lower.includes('lead generation') && /\b(lead|leads)\b/.test(q))
    )
  })
  if (matchedSkill) {
    return {
      text: `Yes! **${matchedSkill}** is one of my core strengths with 5+ years of experience. Would you like to discuss how I can support your team with it?`,
      suggestedPrompts: ["Yes, let's connect", 'Services', 'Hire & Rates'],
    }
  }

  // ── 15. Education / Resume / Location / Years ─────────────────────────────
  if (/\b(education|degree|college|university|school|graduate|diploma|customs|bachelor)\b/.test(q)) {
    return {
      text: `I hold a **${education.degree}** from ${education.school} (${education.period}). Would you like to check my work experience or resume too?`,
      suggestedPrompts: ['Experience', 'Services', 'Skills'],
    }
  }

  if (/\b(resume|cv|curriculum vitae|pdf|download resume)\b/.test(q)) {
    return {
      text: `You can view my interactive **Resume Sheet** or download the PDF anytime by clicking **"View & Download Resume"** at the top of the page (or "Resume" in the menu).`,
      suggestedPrompts: ['Experience', 'Hire & Rates', 'Send a Message'],
    }
  }

  if (/\b(location|where are you|where do you|country|philippines|iloilo|remote|based|work from)\b/.test(q)) {
    return {
      text: `I'm based in **${profile.location}** and work 100% remotely with clients worldwide. What timezone is your team in?`,
      suggestedPrompts: ['Full-time or Part-time?', 'Hire & Rates', "Yes, let's connect"],
    }
  }

  if (/\b(how long|years|how many years|since when)\b/.test(q)) {
    return {
      text: `I have **5+ years** of professional VA experience across administrative support, customer service, CRM management, social media, and lead generation.`,
      suggestedPrompts: ['Experience', 'Services', 'Hire & Rates'],
    }
  }

  // ── 16. Hire / Direct message / Connect ───────────────────────────────────
  if (/\b(hire|work together|work with|message|send a message|direct message|dm|get started|let's connect|start working|onboard|looking for a va|need a va)\b/.test(q)) {
    return {
      text: `I'd love to help you get started! Fill out the quick form below with your name, email, and what you're looking for—I'll reply personally.`,
      openForm: true,
      suggestedPrompts: ['Services', 'Hire & Rates', 'Tools & CRM'],
    }
  }

  // ── 17. Admin-configured Switch rules (keyword match) ─────────────────────
  let bestRule: ChatAutomationRule | null = null
  let bestScore = 0
  for (const rule of config.rules) {
    if (!rule.enabled || !rule.reply.trim()) continue
    const score = scoreRule(q, rule)
    if (score > bestScore) {
      bestScore = score
      bestRule = rule
    }
  }
  if (bestRule && bestScore >= 2) {
    return {
      text: bestRule.reply,
      openForm: bestRule.openForm,
      matchedRule: bestRule.label,
      suggestedPrompts: prompts,
    }
  }

  // ── 18. Natural fallback ──────────────────────────────────────────────────
  const shortInput = raw.length > 60 ? `${raw.slice(0, 60)}…` : raw
  return {
    text: `Got it—thanks for asking about "${shortInput}"! I can give you exact details on my **services, tools, past roles, availability, or rates**—or you can send a direct message below and I'll reply personally.`,
    suggestedPrompts: [...prompts, 'Send a Message'].filter((v, i, a) => a.indexOf(v) === i).slice(0, 4),
  }
}

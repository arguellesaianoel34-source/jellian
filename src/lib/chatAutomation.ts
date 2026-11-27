import {
  defaultChatAutomation,
  type ChatAutomationRule,
  type EditableChatAutomation,
  type EditableProfile,
} from './useSiteContent'

export interface AutomationReply {
  text: string
  openForm?: boolean
  matchedRule?: string
  suggestedPrompts?: string[]
}

function getSuggestedPrompts(rules: ChatAutomationRule[]): string[] {
  return rules
    .filter((r) => r.enabled && r.label.trim().length > 0)
    .slice(0, 4)
    .map((r) => r.label)
}

function scoreRule(query: string, rule: ChatAutomationRule): number {
  const keywords = rule.keywords
    .split(',')
    .map((k) => k.trim().toLowerCase())
    .filter(Boolean)

  let score = 0
  for (const kw of keywords) {
    if (query.includes(kw)) {
      score += kw.length
    }
  }
  if (rule.label && query.includes(rule.label.toLowerCase())) {
    score += rule.label.length
  }
  return score
}

/**
 * Self-contained n8n-inspired automation router.
 * Evaluates the client's chat message against admin-configured Switch rules
 * and falls back to the default response when no keyword branch matches.
 */
export function runChatAutomation(
  input: string,
  profile: Pick<EditableProfile, 'firstName' | 'role' | 'email' | 'phone' | 'location'>,
  config: EditableChatAutomation = defaultChatAutomation,
): AutomationReply {
  const q = input.toLowerCase().trim()
  const prompts = getSuggestedPrompts(config.rules)

  if (!q || /^(hi|hello|hey|good\s*(morning|afternoon|evening)|kumusta)\b/.test(q)) {
    return {
      text: config.greetingMessage,
      suggestedPrompts: prompts,
    }
  }

  if (q.includes('thank')) {
    return {
      text: "You're very welcome! Let me know if there's anything else I can help you with.",
      suggestedPrompts: prompts,
    }
  }

  // Switch node: find the highest-scoring enabled rule matching the client's chat.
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

  if (bestRule) {
    return {
      text: bestRule.reply,
      openForm: bestRule.openForm,
      matchedRule: bestRule.label,
      suggestedPrompts: prompts,
    }
  }

  if (q.includes('location') || q.includes('where')) {
    return {
      text: `I'm based in ${profile.location} and work remotely with clients worldwide. You can also reach me at ${profile.email}.`,
      openForm: true,
      suggestedPrompts: prompts,
    }
  }

  return {
    text: config.fallbackReply,
    openForm: true,
    suggestedPrompts: prompts,
  }
}

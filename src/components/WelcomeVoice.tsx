import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Volume2, VolumeX, X } from 'lucide-react'
import { useSiteProfile } from '../lib/useSiteContent'

const DISMISS_KEY = 'welcome-voice-dismissed'

/**
 * Floating welcome control that speaks a greeting via the browser's
 * SpeechSynthesis API. Auto-play is blocked by browsers, so a small prompt
 * invites the visitor to tap once; the choice is remembered per browser.
 */
export function WelcomeVoice() {
  const liveProfile = useSiteProfile()
  const supported = typeof window !== 'undefined' && 'speechSynthesis' in window
  const [speaking, setSpeaking] = useState(false)
  const [showPrompt, setShowPrompt] = useState(false)
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null)

  // Surface the prompt shortly after load unless already dismissed.
  useEffect(() => {
    if (!supported) return
    const dismissed = localStorage.getItem(DISMISS_KEY)
    if (dismissed) return
    const t = setTimeout(() => setShowPrompt(true), 1500)
    return () => clearTimeout(t)
  }, [supported])

  // Cancel any speech if the component unmounts.
  useEffect(() => () => window.speechSynthesis?.cancel(), [])

  const speak = () => {
    const synth = window.speechSynthesis
    const u = new SpeechSynthesisUtterance(liveProfile.welcomeMessage)
    u.rate = 0.98
    u.pitch = 1.05
    // Prefer a natural English voice if one is installed.
    const voices = synth.getVoices()
    const preferred = voices.find((v) => /en(-|_)?(US|GB)/i.test(v.lang) && /female|zira|samantha|google/i.test(v.name))
    if (preferred) u.voice = preferred
    u.onend = () => setSpeaking(false)
    u.onerror = () => setSpeaking(false)
    utteranceRef.current = u
    synth.cancel()
    synth.speak(u)
    setSpeaking(true)
  }

  const toggle = () => {
    if (!supported) return
    if (speaking) {
      window.speechSynthesis.cancel()
      setSpeaking(false)
    } else {
      speak()
    }
  }

  const dismissPrompt = () => {
    setShowPrompt(false)
    localStorage.setItem(DISMISS_KEY, '1')
  }

  const playFromPrompt = () => {
    dismissPrompt()
    speak()
  }

  if (!supported) return null

  return (
    <div className="fixed bottom-4 left-4 z-50 flex flex-col items-start gap-3 sm:bottom-6 sm:left-6">
      <AnimatePresence>
        {showPrompt && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.95 }}
            className="relative max-w-[13.5rem] rounded-2xl border border-line bg-surface p-4 pr-8 text-sm shadow-lg sm:max-w-[15rem]"
          >
            <button
              onClick={dismissPrompt}
              aria-label="Dismiss"
              className="absolute right-2 top-2 text-ink-dim transition-colors hover:text-ink"
            >
              <X size={16} />
            </button>
            <p className="mb-3 text-ink-dim">
              👋 Want a quick voice welcome from Jelian?
            </p>
            <button
              onClick={playFromPrompt}
              className="rounded-full bg-brand px-4 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-brand-2"
            >
              Play welcome
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.button
        onClick={toggle}
        whileHover={{ scale: 1.08 }}
        whileTap={{ scale: 0.92 }}
        aria-label={speaking ? 'Stop welcome voice' : 'Play welcome voice'}
        className="relative grid h-12 w-12 place-items-center rounded-full bg-brand text-white shadow-lg shadow-brand/30 transition-colors hover:bg-brand-2 sm:h-14 sm:w-14"
      >
        {/* Pulsing ring while speaking */}
        {speaking && (
          <motion.span
            className="absolute inset-0 rounded-full bg-brand"
            animate={{ scale: [1, 1.5], opacity: [0.5, 0] }}
            transition={{ duration: 1.2, repeat: Infinity, ease: 'easeOut' }}
          />
        )}
        {speaking ? <VolumeX size={22} /> : <Volume2 size={22} />}
      </motion.button>
    </div>
  )
}

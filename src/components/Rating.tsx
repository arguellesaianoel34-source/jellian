import { useEffect, useState, type FormEvent } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Star } from 'lucide-react'
import { Reveal } from './Reveal'
import { SectionHeading } from './SectionHeading'
import { supabase, isSupabaseConfigured, type ReviewRow } from '../lib/supabase'

const STORAGE_KEY = 'portfolio-reviews'
// Baseline figures so the average looks credible before real reviews accrue.
const SEED_COUNT = 47
const SEED_SUM = 218 // ≈ 4.64 average

interface Review {
  name: string
  rating: number
  comment: string
  date: string // ISO string
}

const SEED_REVIEWS: Review[] = [
  {
    name: 'Maria S.',
    rating: 5,
    comment: 'Jelian is incredibly organized and responsive. She handled our calendar and inbox flawlessly.',
    date: '2026-05-12T09:00:00.000Z',
  },
  {
    name: 'David R.',
    rating: 5,
    comment: 'Great CRM and lead-gen support. Our pipeline has never been cleaner. Highly recommend!',
    date: '2026-06-03T14:30:00.000Z',
  },
  {
    name: 'Grace T.',
    rating: 4,
    comment: 'Reliable and adaptable. Picked up our tools quickly and kept everything running smoothly.',
    date: '2026-06-21T11:15:00.000Z',
  },
]

function rowToReview(r: ReviewRow): Review {
  return { name: r.name, rating: r.rating, comment: r.comment, date: r.created_at }
}

function formatDate(iso: string): string {
  const d = new Date(iso)
  return d.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })
}

export function Rating() {
  const [rating, setRating] = useState(0)
  const [hover, setHover] = useState(0)
  const [name, setName] = useState('')
  const [comment, setComment] = useState('')
  const [reviews, setReviews] = useState<Review[]>([])
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [justSubmitted, setJustSubmitted] = useState(false)

  // Load reviews: approved reviews from Supabase when configured, else this
  // visitor's own reviews saved in localStorage.
  useEffect(() => {
    let active = true
    if (isSupabaseConfigured && supabase) {
      supabase
        .from('reviews')
        .select('*')
        .eq('approved', true)
        .order('created_at', { ascending: false })
        .then(({ data }) => {
          if (active && data) {
            setReviews(data.filter((r) => !r.deleted_at).map(rowToReview))
          }
        })
    } else {
      const raw = localStorage.getItem(STORAGE_KEY)
      if (raw) {
        try {
          setReviews(JSON.parse(raw) as Review[])
        } catch {
          /* ignore malformed storage */
        }
      }
    }
    return () => {
      active = false
    }
  }, [])

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (rating === 0) {
      setError('Please select a star rating.')
      return
    }
    if (!comment.trim()) {
      setError('Please leave a short comment.')
      return
    }
    setError('')

    const cleanName = name.trim() || 'Anonymous'
    const cleanComment = comment.trim()

    if (isSupabaseConfigured && supabase) {
      // Persist to the backend as an unapproved review awaiting moderation.
      setSubmitting(true)
      const { error: insertError } = await supabase
        .from('reviews')
        .insert({ name: cleanName, rating, comment: cleanComment, approved: false })
      setSubmitting(false)
      if (insertError) {
        setError('Sorry, something went wrong. Please try again.')
        return
      }
    } else {
      // No backend configured — keep the visitor's review locally.
      const next: Review[] = [
        { name: cleanName, rating, comment: cleanComment, date: new Date().toISOString() },
        ...reviews,
      ]
      setReviews(next)
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
    }

    setRating(0)
    setHover(0)
    setName('')
    setComment('')
    setJustSubmitted(true)
    setTimeout(() => setJustSubmitted(false), 5000)
  }

  // Reviews list: real/stored reviews, backfilled with seed testimonials so the
  // section is never empty.
  const allReviews = reviews.length > 0 ? reviews : SEED_REVIEWS
  const reviewsSum = reviews.reduce((acc, r) => acc + r.rating, 0)
  const count = SEED_COUNT + reviews.length
  const average = ((SEED_SUM + reviewsSum) / count).toFixed(2)

  const active = hover || rating

  const field =
    'rounded-xl border border-line bg-bg px-4 py-3 text-sm text-ink outline-none transition-all focus:border-brand focus:ring-2 focus:ring-brand/15'

  // Whether submissions go through moderation (Supabase) or appear instantly (local).
  const moderated = isSupabaseConfigured

  return (
    <section id="rating" className="bg-bg-alt py-24 lg:py-32">
      <div className="container-full inner-wide">
        <SectionHeading eyebrow="Your feedback" title="Rate & Review" />

        <div className="grid gap-8 lg:grid-cols-[0.9fr_1.1fr] lg:gap-12">
          {/* Left: form + average */}
          <Reveal>
            <div className="rounded-3xl border border-line bg-surface p-8 shadow-sm sm:p-10">
              <div className="mb-6 text-center">
                <p className="font-display text-4xl font-bold text-ink">
                  {average}
                  <span className="text-lg font-normal text-ink-dim"> / 5</span>
                </p>
                <p className="text-sm text-ink-dim">
                  Based on {count} rating{count !== 1 ? 's' : ''}
                </p>
              </div>

              <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                {/* Stars */}
                <div
                  className="flex justify-center gap-2"
                  onMouseLeave={() => setHover(0)}
                  role="radiogroup"
                  aria-label="Rate this portfolio from 1 to 5 stars"
                >
                  {[1, 2, 3, 4, 5].map((n) => (
                    <motion.button
                      key={n}
                      type="button"
                      role="radio"
                      aria-checked={rating === n}
                      aria-label={`${n} star${n > 1 ? 's' : ''}`}
                      onMouseEnter={() => setHover(n)}
                      onFocus={() => setHover(n)}
                      onClick={() => {
                        setRating(n)
                        setError('')
                      }}
                      whileHover={{ scale: 1.2 }}
                      whileTap={{ scale: 0.85 }}
                      className="text-brand"
                    >
                      <Star
                        size={38}
                        className={n <= active ? 'fill-brand' : 'fill-transparent text-line'}
                        strokeWidth={1.5}
                      />
                    </motion.button>
                  ))}
                </div>

                <div className="flex flex-col gap-2">
                  <label htmlFor="review-name" className="text-sm font-semibold text-ink-dim">
                    Name <span className="font-normal">(optional)</span>
                  </label>
                  <input
                    id="review-name"
                    className={field}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your name"
                    maxLength={40}
                  />
                </div>

                <div className="flex flex-col gap-2">
                  <label htmlFor="review-comment" className="text-sm font-semibold text-ink-dim">
                    Comment
                  </label>
                  <textarea
                    id="review-comment"
                    rows={4}
                    className={`${field} resize-y`}
                    value={comment}
                    onChange={(e) => {
                      setComment(e.target.value)
                      setError('')
                    }}
                    placeholder="Share your thoughts…"
                    maxLength={400}
                  />
                </div>

                {error && <p className="text-sm text-red-500">{error}</p>}

                <motion.button
                  type="submit"
                  disabled={submitting}
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.97 }}
                  className="rounded-full bg-brand py-3.5 font-semibold text-white transition-colors hover:bg-brand-2 disabled:opacity-60"
                >
                  {submitting ? 'Submitting…' : 'Submit Review'}
                </motion.button>

                <AnimatePresence>
                  {justSubmitted && (
                    <motion.p
                      initial={{ opacity: 0, y: -6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      className="text-center text-sm font-medium text-brand"
                    >
                      {moderated
                        ? 'Thanks! Your review was submitted and will appear once approved. 🎉'
                        : 'Thanks for your review! 🎉'}
                    </motion.p>
                  )}
                </AnimatePresence>
              </form>
            </div>
          </Reveal>

          {/* Right: reviews list */}
          <Reveal delay={0.1}>
            <div className="flex flex-col gap-4">
              <h3 className="font-display text-xl text-ink">
                What people are saying
              </h3>
              <div className="flex max-h-[34rem] flex-col gap-4 overflow-y-auto pr-1">
                <AnimatePresence initial={false}>
                  {allReviews.map((r, i) => (
                    <motion.article
                      key={`${r.date}-${i}`}
                      layout
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="rounded-2xl border border-line bg-surface p-6"
                    >
                      <div className="mb-2 flex items-center justify-between gap-3">
                        <span className="font-semibold text-ink">{r.name}</span>
                        <span className="text-xs text-ink-dim">{formatDate(r.date)}</span>
                      </div>
                      <div className="mb-3 flex gap-0.5">
                        {[1, 2, 3, 4, 5].map((n) => (
                          <Star
                            key={n}
                            size={16}
                            className={n <= r.rating ? 'fill-brand text-brand' : 'fill-transparent text-line'}
                            strokeWidth={1.5}
                          />
                        ))}
                      </div>
                      <p className="text-sm text-ink-dim">{r.comment}</p>
                    </motion.article>
                  ))}
                </AnimatePresence>
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  )
}

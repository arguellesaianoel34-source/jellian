export const PH_TIMEZONE = 'Asia/Manila'

export const CLIENT_TIME_SLOTS: Array<{ value: string; label: string }> = [
  { value: '08:00', label: '08:00 AM' },
  { value: '09:00', label: '09:00 AM' },
  { value: '10:00', label: '10:00 AM' },
  { value: '11:00', label: '11:00 AM' },
  { value: '12:00', label: '12:00 PM' },
  { value: '13:00', label: '01:00 PM' },
  { value: '14:00', label: '02:00 PM' },
  { value: '15:00', label: '03:00 PM' },
  { value: '16:00', label: '04:00 PM' },
  { value: '17:00', label: '05:00 PM' },
  { value: '18:00', label: '06:00 PM' },
  { value: '19:00', label: '07:00 PM' },
  { value: '20:00', label: '08:00 PM' },
  { value: '21:00', label: '09:00 PM' },
]

export const CLIENT_TIMEZONES: Array<{ value: string; label: string }> = [
  { value: 'America/New_York', label: 'US Eastern (America/New_York)' },
  { value: 'America/Chicago', label: 'US Central (America/Chicago)' },
  { value: 'America/Denver', label: 'US Mountain (America/Denver)' },
  { value: 'America/Los_Angeles', label: 'US Pacific (America/Los_Angeles)' },
  { value: 'Europe/London', label: 'UK (Europe/London)' },
  { value: 'Europe/Berlin', label: 'Central Europe (Europe/Berlin)' },
  { value: 'Australia/Sydney', label: 'Australia (Australia/Sydney)' },
  { value: 'Asia/Singapore', label: 'Singapore (Asia/Singapore)' },
  { value: 'Asia/Manila', label: 'Philippines (Asia/Manila, UTC+8)' },
]

export function getAllTimezoneOptions(detectedTz: string): Array<{ value: string; label: string }> {
  const seen = new Set<string>()
  const result: Array<{ value: string; label: string }> = []

  const add = (value: string, label: string) => {
    if (!value || seen.has(value)) return
    seen.add(value)
    result.push({ value, label })
  }

  if (detectedTz) {
    add(detectedTz, `Your Timezone (${detectedTz})`)
  }
  CLIENT_TIMEZONES.forEach((tz) => add(tz.value, tz.label))

  try {
    const intlWithSupported = Intl as typeof Intl & {
      supportedValuesOf?: (key: 'timeZone') => string[]
    }
    if (typeof intlWithSupported.supportedValuesOf === 'function') {
      intlWithSupported.supportedValuesOf('timeZone').forEach((tz) => add(tz, tz))
    }
  } catch {
    // ignore in older runtimes
  }

  return result
}

export interface PhConversionResult {
  clientTimeLabel: string
  phDateISO: string
  phDateLabel: string
  phTimeLabel: string
  isDifferentDay: boolean
}

function getWallClockParts(instant: Date, timeZone: string) {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).formatToParts(instant)

  const get = (type: string) => Number(parts.find((p) => p.type === type)?.value ?? 0)
  const h = get('hour')
  return {
    year: get('year'),
    month: get('month'),
    day: get('day'),
    hour: h === 24 ? 0 : h,
    minute: get('minute'),
  }
}

/**
 * Converts a wall-clock `dateStr` (YYYY-MM-DD) + `timeStr` (HH:mm) in `sourceTz`
 * into Philippine Time (Asia/Manila, UTC+8).
 */
export function convertClientTimeToPh(
  dateStr: string,
  timeStr: string,
  sourceTz: string,
): PhConversionResult {
  const safeDate = /^\d{4}-\d{2}-\d{2}$/.test(dateStr)
    ? dateStr
    : new Date().toISOString().split('T')[0]
  const [y, m, d] = safeDate.split('-').map(Number)
  const [hh, mm] = (timeStr || '09:00').split(':').map(Number)
  const targetWallMs = Date.UTC(y, m - 1, d, hh || 0, mm || 0)

  let utcMs = targetWallMs
  try {
    // 2 iterations accurately resolve timezone offset + DST transitions
    for (let i = 0; i < 2; i++) {
      const p = getWallClockParts(new Date(utcMs), sourceTz)
      const currentWallMs = Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute)
      utcMs += targetWallMs - currentWallMs
    }
  } catch {
    // Fallback if invalid timezone
  }

  const instant = new Date(utcMs)
  const phDateISO = new Intl.DateTimeFormat('en-CA', {
    timeZone: PH_TIMEZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(instant)
  const phDateLabel = new Intl.DateTimeFormat('en-US', {
    timeZone: PH_TIMEZONE,
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(instant)
  const phTimeLabel = new Intl.DateTimeFormat('en-US', {
    timeZone: PH_TIMEZONE,
    hour: '2-digit',
    minute: '2-digit',
  }).format(instant)

  let clientTimeLabel = timeStr
  try {
    clientTimeLabel = new Intl.DateTimeFormat('en-US', {
      timeZone: sourceTz,
      hour: '2-digit',
      minute: '2-digit',
    }).format(instant)
  } catch {
    clientTimeLabel = phTimeLabel
  }

  return {
    clientTimeLabel,
    phDateISO,
    phDateLabel,
    phTimeLabel,
    isDifferentDay: phDateISO !== safeDate,
  }
}

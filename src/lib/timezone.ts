export const PH_TIMEZONE = 'Asia/Manila'

export interface PhSlot {
  id: string
  hour: number
  minute: number
  phLabel: string
}

export const PH_BASE_SLOTS: PhSlot[] = [
  { id: '09:00', hour: 9, minute: 0, phLabel: '09:00 AM' },
  { id: '10:30', hour: 10, minute: 30, phLabel: '10:30 AM' },
  { id: '13:00', hour: 13, minute: 0, phLabel: '01:00 PM' },
  { id: '15:00', hour: 15, minute: 0, phLabel: '03:00 PM' },
  { id: '17:00', hour: 17, minute: 0, phLabel: '05:00 PM' },
  { id: '20:00', hour: 20, minute: 0, phLabel: '08:00 PM' },
  { id: '22:00', hour: 22, minute: 0, phLabel: '10:00 PM' },
]

export const CLIENT_TIMEZONES: Array<{ value: string; label: string }> = [
  { value: 'Asia/Manila', label: 'Philippines (PH Time, UTC+8)' },
  { value: 'America/New_York', label: 'US Eastern (New York)' },
  { value: 'America/Chicago', label: 'US Central (Chicago)' },
  { value: 'America/Denver', label: 'US Mountain (Denver)' },
  { value: 'America/Los_Angeles', label: 'US Pacific (Los Angeles)' },
  { value: 'Europe/London', label: 'UK (London)' },
  { value: 'Europe/Berlin', label: 'Central Europe (Berlin)' },
  { value: 'Australia/Sydney', label: 'Australia (Sydney)' },
  { value: 'Asia/Singapore', label: 'Singapore (SGT, UTC+8)' },
]

export interface ConvertedSlot {
  phLabel: string
  targetTime: string
  targetDate: string
  isDifferentDay: boolean
}

/**
 * Converts a PH Time (UTC+8) slot on `dateStr` (YYYY-MM-DD) into `targetTz`.
 */
export function convertPhSlotToTimezone(
  dateStr: string,
  hour: number,
  minute: number,
  targetTz: string,
): ConvertedSlot {
  const safeDate = /^\d{4}-\d{2}-\d{2}$/.test(dateStr)
    ? dateStr
    : new Date().toISOString().split('T')[0]
  const iso = `${safeDate}T${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}:00+08:00`
  const instant = new Date(iso)

  const phTime = new Intl.DateTimeFormat('en-US', {
    timeZone: PH_TIMEZONE,
    hour: '2-digit',
    minute: '2-digit',
  }).format(instant)
  const phDay = new Intl.DateTimeFormat('en-CA', {
    timeZone: PH_TIMEZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(instant)

  try {
    const targetTime = new Intl.DateTimeFormat('en-US', {
      timeZone: targetTz,
      hour: '2-digit',
      minute: '2-digit',
    }).format(instant)
    const targetDay = new Intl.DateTimeFormat('en-CA', {
      timeZone: targetTz,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).format(instant)
    const targetDate = new Intl.DateTimeFormat('en-US', {
      timeZone: targetTz,
      month: 'short',
      day: 'numeric',
    }).format(instant)
    return {
      phLabel: phTime,
      targetTime,
      targetDate,
      isDifferentDay: targetDay !== phDay,
    }
  } catch {
    return {
      phLabel: phTime,
      targetTime: phTime,
      targetDate: safeDate,
      isDifferentDay: false,
    }
  }
}

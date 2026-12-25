// Plain arrays instead of toLocaleDateString: Intl date formatting differs between
// JS engines (Hermes on the phone vs the browser), this gives the same output everywhere.
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const MONTHS_LONG = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December'
]

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const pad2 = (n: number) => String(n).padStart(2, '0')
const MS_PER_DAY = 86_400_000

// "2026-12-21T10:30:00.000Z" → "21 Dec" (in the device's local time zone)
export const formatShortDate = (iso: string): string => {
  const d = new Date(iso)
  return `${d.getDate()} ${MONTHS[d.getMonth()]}`
}

// (12, 2026) → "December 2026". month is 1–12, like the API uses
export const formatMonth = (month: number, year: number): string =>
  `${MONTHS_LONG[month - 1]} ${year}`

// The month/year pair the API expects for "this month"
export const currentMonth = (now = new Date()) => ({
  month: now.getMonth() + 1,
  year: now.getFullYear()
})

// The local calendar day of an ISO date: "2026-12-21". Two transactions are on the
// same day when their keys match (compare these, not the ISO strings, which are UTC)
export const dayKey = (iso: string): string => {
  const d = new Date(iso)
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`
}

// List heading for a day: "Today", "Yesterday", "Mon, 21 Dec", or "21 Dec 2025" for older years
export const formatDayHeading = (iso: string, now = new Date()): string => {
  const d = new Date(iso)
  // Compare midnights, not exact times. Math.round: a day with a DST change is 23 or 25 hours
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime()
  const day = new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime()
  const daysAgo = Math.round((today - day) / MS_PER_DAY)

  if (daysAgo === 0) return 'Today'
  if (daysAgo === 1) return 'Yesterday'
  if (d.getFullYear() === now.getFullYear()) {
    return `${WEEKDAYS[d.getDay()]}, ${d.getDate()} ${MONTHS[d.getMonth()]}`
  }
  return `${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`
}

// Month arithmetic on the API's { month: 1–12, year } pair.
// (Dec 2026, +1) → Jan 2027; (Jan 2026, -1) → Dec 2025
export const addMonths = (
  { month, year }: { month: number; year: number },
  delta: number
): { month: number; year: number } => {
  const index = year * 12 + (month - 1) + delta
  return { month: (index % 12) + 1, year: Math.floor(index / 12) }
}

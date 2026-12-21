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

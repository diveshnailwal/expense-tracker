import { formatMoney } from '@expense/shared'

// The amount being typed on the numpad, kept as a string ("1250.5"), never a number:
// no float errors, and it goes to the API as-is (the API wants a string with max 2 decimals).

export type NumpadKey = '0' | '1' | '2' | '3' | '4' | '5' | '6' | '7' | '8' | '9' | '.' | 'back'

// ₹99,99,99,999 is plenty for one expense (the DB column allows 10 digits before the point)
const MAX_INT_DIGITS = 9
const MAX_DECIMALS = 2

// Returns the new value. A key that isn't allowed returns the old value unchanged.
export function pressKey(value: string, key: NumpadKey): string {
  if (key === 'back') return value.slice(0, -1)

  const [int = '', decimals] = value.split('.')
  const hasPoint = decimals !== undefined

  if (key === '.') {
    if (hasPoint) return value // only one point
    return (int || '0') + '.' // "." on an empty amount → "0."
  }

  // A digit
  if (hasPoint) return decimals.length < MAX_DECIMALS ? value + key : value
  if (int === '0') return key // no leading zeros: "0" then "5" → "5"
  return int.length < MAX_INT_DIGITS ? value + key : value
}

// "", "0", "0." and "0.00" are all zero → Save stays disabled
export function isPositiveAmount(value: string): boolean {
  return /[1-9]/.test(value)
}

// What the API gets: "12." → "12" (its regex doesn't allow a trailing point)
export function toAmount(value: string): string {
  return value.endsWith('.') ? value.slice(0, -1) : value
}

// For the screen, showing exactly what was typed: "1250.5" → "₹1,250.5", "12." → "₹12."
// formatMoney does the Indian grouping; we cut off its ".00" and add the typed decimals back.
export function formatAmountInput(value: string): string {
  const [int = '', decimals] = value.split('.')
  const grouped = formatMoney(int || '0').slice(0, -3)
  return decimals === undefined ? grouped : `${grouped}.${decimals}`
}

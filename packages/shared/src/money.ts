// Money comes from the API as a string ("2500000.5"). We format it with string steps only:
// no Number(), so no float rounding, and the same output on iOS, Android and web
// (Intl number formatting differs between JS engines).

// "2500000.5" → "₹25,00,000.50" · "-100" → "-₹100.00" · "0" → "₹0.00"
export const formatMoney = (value: string): string => {
  const trimmed = value.trim()
  const negative = trimmed.startsWith('-')
  const [intRaw = '0', fraction = ''] = trimmed.replace(/^[-+]/, '').split('.')

  // "007" → "7", but keep a single "0"
  const int = intRaw.replace(/^0+(?=\d)/, '') || '0'

  // Indian grouping: last 3 digits, then groups of 2 → 25,00,000
  const last3 = int.slice(-3)
  const rest = int.slice(0, -3)
  const grouped = rest ? `${rest.replace(/\B(?=(\d{2})+$)/g, ',')},${last3}` : last3

  // The DB stores max 2 decimals, so padding is enough (no rounding needed)
  const paise = fraction.padEnd(2, '0').slice(0, 2)

  return `${negative ? '-' : ''}₹${grouped}.${paise}`
}

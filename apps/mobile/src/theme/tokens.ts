import type { TextStyle, ViewStyle } from 'react-native'

// Light and dark use the SAME keys, so a screen never cares which one is active.
// Text-on-surface colors (income/expense/warning) are the darker shades in light mode
// because they must pass 4.5:1 contrast on white.
const light = {
  background: '#F5F6FA',
  surface: '#FFFFFF',
  surfaceMuted: '#EEF0F5',
  text: '#0F172A',
  textMuted: '#5E6B80',
  border: '#E2E8F0',
  primary: '#4F46E5',
  primaryText: '#4F46E5',
  onPrimary: '#FFFFFF',
  // Dark overlay for chips on a primary card: keeps white text readable (white overlays made it fail)
  onPrimarySoft: 'rgba(0,0,0,0.2)',
  income: '#15803D',
  expense: '#DC2626',
  warning: '#B45309'
}

export type Palette = typeof light
export type ColorScheme = 'light' | 'dark'

// `Palette` type forces dark to have exactly the same keys as light
const dark: Palette = {
  background: '#0B0C10',
  surface: '#16181D',
  surfaceMuted: '#1F2229',
  text: '#F1F5F9',
  textMuted: '#94A3B8',
  border: '#2A2E37',
  primary: '#5B5FEF',
  primaryText: '#818CF8',
  onPrimary: '#FFFFFF',
  // Dark overlay for chips on a primary card: keeps white text readable (white overlays made it fail)
  onPrimarySoft: 'rgba(0,0,0,0.2)',
  income: '#3FCF74',
  expense: '#FF6B6E',
  warning: '#FBBF24'
}

export const palettes: Record<ColorScheme, Palette> = { light, dark }

// 4-point grid: every gap/padding comes from here, no random 13s and 18s
export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32
} as const

export const radius = {
  sm: 10,
  md: 14,
  lg: 20,
  xl: 28,
  pill: 999
} as const

// `satisfies` checks each entry is a valid TextStyle but keeps the exact values in the type
export const type = {
  // The big amount on the add-expense screen
  display: { fontSize: 48, lineHeight: 56, fontWeight: '700' },
  largeTitle: { fontSize: 32, lineHeight: 38, fontWeight: '700' },
  title: { fontSize: 22, lineHeight: 28, fontWeight: '700' },
  headline: { fontSize: 17, lineHeight: 22, fontWeight: '600' },
  body: { fontSize: 15, lineHeight: 20, fontWeight: '400' },
  label: { fontSize: 14, lineHeight: 18, fontWeight: '500' },
  caption: { fontSize: 13, lineHeight: 16, fontWeight: '400' },
  // tabular-nums = every digit is the same width, so amounts in a list line up
  amount: { fontVariant: ['tabular-nums'] }
} satisfies Record<string, TextStyle>

// Light: soft shadow. Dark: shadows are invisible on black, so cards use a border instead.
// fab: the floating button needs a stronger lift than a card. In dark mode the primary color
// already stands out against the near-black background, so it gets nothing.
export const shadows: Record<ColorScheme, { card: ViewStyle; fab: ViewStyle }> = {
  light: {
    card: { boxShadow: '0 2px 12px rgba(15, 23, 42, 0.06)' },
    fab: { boxShadow: '0 6px 16px rgba(15, 23, 42, 0.2)' }
  },
  dark: { card: { borderWidth: 1, borderColor: dark.border }, fab: {} }
}

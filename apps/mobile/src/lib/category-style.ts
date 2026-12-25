// Colors a user can give their own category. These are DATA (saved in the DB, like the
// seeded categories' colors), not UI colors, so they live here and not in the theme.
// CategoryIcon draws them as a soft tint, which works in light and dark mode.
export const CATEGORY_COLORS = [
  '#F97316',
  '#EAB308',
  '#22C55E',
  '#10B981',
  '#14B8A6',
  '#0EA5E9',
  '#3B82F6',
  '#8B5CF6',
  '#EC4899',
  '#F43F5E',
  '#64748B'
] as const

// The two kinds, in the order the chips show them
export const CATEGORY_TYPES = [
  { value: 'expense', label: 'Expense' },
  { value: 'income', label: 'Income' }
] as const

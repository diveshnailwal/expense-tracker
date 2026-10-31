import { CategoryType } from '../generated/prisma/client'

type DefaultCategory = {
  name: string
  type: CategoryType
  icon: string
  color: string
}

// Seeded for every new user (copied per user, so they can rename/delete their own)
export const DEFAULT_CATEGORIES: DefaultCategory[] = [
  { name: 'Food & Dining', type: 'expense', icon: 'utensils', color: '#F97316' },
  { name: 'Groceries', type: 'expense', icon: 'shopping-basket', color: '#22C55E' },
  { name: 'Transport', type: 'expense', icon: 'car', color: '#3B82F6' },
  { name: 'Shopping', type: 'expense', icon: 'shopping-bag', color: '#EC4899' },
  { name: 'Bills & Utilities', type: 'expense', icon: 'receipt', color: '#EAB308' },
  { name: 'Rent', type: 'expense', icon: 'home', color: '#8B5CF6' },
  { name: 'Entertainment', type: 'expense', icon: 'film', color: '#F43F5E' },
  { name: 'Health', type: 'expense', icon: 'heart-pulse', color: '#EF4444' },
  { name: 'Education', type: 'expense', icon: 'book', color: '#0EA5E9' },
  { name: 'Others', type: 'expense', icon: 'ellipsis', color: '#64748B' },
  { name: 'Salary', type: 'income', icon: 'briefcase', color: '#10B981' },
  { name: 'Other Income', type: 'income', icon: 'plus-circle', color: '#14B8A6' }
]

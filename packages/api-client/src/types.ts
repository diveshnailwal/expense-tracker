import type { AccountType, CategoryType, TransactionSource, TransactionType } from '@expense/shared'

export type Tokens = {
  accessToken: string
  refreshToken: string
}

export type PublicUser = {
  id: number
  name: string
  email: string
}

export type AuthResponse = Tokens & {
  message: string
  user: PublicUser
}

// Where tokens live is the app's choice: SecureStore on mobile, something else on web
export type TokenStorage = {
  get: () => Promise<Tokens | null>
  set: (tokens: Tokens) => Promise<void>
  clear: () => Promise<void>
}

// ---------- API response types (what the JSON looks like, not the Prisma models) ----------

// Money arrives as a string ("250.5") — Prisma Decimal. Never parse it into a JS number for math.
export type Money = string
// Dates arrive as ISO strings ("2026-12-21T10:30:00.000Z"), not Date objects
export type IsoDate = string

export type Account = {
  id: number
  userId: number
  name: string
  type: AccountType
  balance: Money
  currency: string
  icon: string | null
  color: string | null
  isArchived: boolean
  createdAt: IsoDate
}

export type Category = {
  id: number
  // null = system category (shared by everyone, can't be deleted)
  userId: number | null
  name: string
  type: CategoryType
  icon: string | null
  color: string | null
  createdAt: IsoDate
}

export type Transaction = {
  id: number
  userId: number
  accountId: number
  // Only set for transfers
  toAccountId: number | null
  categoryId: number
  type: TransactionType
  amount: Money
  note: string | null
  merchant: string | null
  date: IsoDate
  source: TransactionSource
  createdAt: IsoDate
  account: Account
  toAccount: Account | null
  category: Category
}

// One page of a cursor-paginated list. nextCursor null = last page
export type Page<T> = {
  items: T[]
  nextCursor: string | null
}

export type Budget = {
  id: number
  userId: number
  categoryId: number
  amount: Money
  month: number
  year: number
  createdAt: IsoDate
  category: Category
}

// GET /budgets adds how much of the budget is used
export type BudgetWithProgress = Budget & {
  spent: Money
  remaining: Money
}

// GET /reports/summary
export type Summary = {
  totalBalance: Money
  accounts: Pick<Account, 'id' | 'name' | 'type' | 'balance' | 'currency'>[]
  currentMonth: { income: Money; expense: Money; savings: Money }
  // Recent list has no toAccount (the API doesn't include it here)
  recentTransactions: Omit<Transaction, 'toAccount'>[]
}

// GET /reports/category-breakdown — one row per category
export type CategoryTotal = {
  category: Pick<Category, 'id' | 'name' | 'icon' | 'color'>
  total: Money
}

// GET /reports/monthly-trend — one row per month, oldest first
export type MonthTotal = {
  month: number
  year: number
  income: Money
  expense: Money
}

// Delete/archive endpoints just confirm
export type MessageResponse = { message: string }

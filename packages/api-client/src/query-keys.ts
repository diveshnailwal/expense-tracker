import type { CategoryQuery, MonthYearQuery } from '@expense/shared'
import type { TxFilter } from './transactions'

// Every React Query cache key in one place, so screens never type key arrays by hand.
// Keys match by prefix: invalidateQueries({ queryKey: qk.transactions.all }) refreshes
// every transaction list AND detail, whatever their filters.
export const qk = {
  accounts: ['accounts'] as const,

  categories: {
    all: ['categories'] as const,
    list: (query: CategoryQuery = {}) => ['categories', query] as const
  },

  transactions: {
    all: ['transactions'] as const,
    // Every list, whatever its filter (not the details)
    lists: ['transactions', 'list'] as const,
    list: (filter: TxFilter = {}) => ['transactions', 'list', filter] as const,
    detail: (id: number) => ['transactions', 'detail', id] as const
  },

  budgets: {
    all: ['budgets'] as const,
    list: (period: Required<MonthYearQuery>) => ['budgets', period] as const
  },

  reports: {
    all: ['reports'] as const,
    summary: ['reports', 'summary'] as const,
    categoryBreakdown: (period: MonthYearQuery = {}) =>
      ['reports', 'category-breakdown', period] as const,
    monthlyTrend: ['reports', 'monthly-trend'] as const
  }
}

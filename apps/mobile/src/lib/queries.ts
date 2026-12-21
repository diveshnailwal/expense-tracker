import { qk } from '@expense/api-client'
import type { CategoryQuery, MonthYearQuery } from '@expense/shared'
import { useQuery } from '@tanstack/react-query'
import { api } from './api'

// Accounts and categories rarely change → keep them fresh longer than the 30s default
const FIVE_MIN = 5 * 60_000

export const useAccounts = () =>
  useQuery({ queryKey: qk.accounts, queryFn: () => api.accounts.list(), staleTime: FIVE_MIN })

export const useCategories = (query: CategoryQuery = {}) =>
  useQuery({
    queryKey: qk.categories.list(query),
    queryFn: () => api.categories.list(query),
    staleTime: FIVE_MIN
  })

// Home: balance, this month's totals, last 5 transactions — one request
export const useSummary = () =>
  useQuery({ queryKey: qk.reports.summary, queryFn: () => api.reports.summary() })

export const useBudgets = (period: Required<MonthYearQuery>) =>
  useQuery({ queryKey: qk.budgets.list(period), queryFn: () => api.budgets.list(period) })

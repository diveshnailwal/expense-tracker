import { qk, type Page, type Transaction, type TxFilter } from '@expense/api-client'
import type { CategoryQuery, MonthYearQuery } from '@expense/shared'
import {
  keepPreviousData,
  useInfiniteQuery,
  useQuery,
  useQueryClient,
  type InfiniteData
} from '@tanstack/react-query'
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

// Transactions screen: one page (20 rows) at a time, the next page loads on scroll.
// All loaded pages live under ONE cache key, so pull-to-refresh refetches them together.
export const useTransactions = (filter: TxFilter = {}) =>
  useInfiniteQuery({
    queryKey: qk.transactions.list(filter),
    queryFn: ({ pageParam }) => api.transactions.list(filter, { cursor: pageParam ?? undefined }),
    // First page has no cursor. The type here (string | null) becomes pageParam's type
    initialPageParam: null as string | null,
    // Server says nextCursor: null on the last page → hasNextPage becomes false
    getNextPageParam: (lastPage) => lastPage.nextCursor,
    // A new filter = a new cache key = nothing to show yet. Keep showing the old list
    // (isPlaceholderData: true) until the new one arrives, instead of flashing a spinner.
    placeholderData: keepPreviousData
  })

// One transaction, for the edit screen
export const useTransaction = (id: number) => {
  const queryClient = useQueryClient()

  return useQuery({
    queryKey: qk.transactions.detail(id),
    queryFn: () => api.transactions.get(id),
    // A bad id from the URL ("/transaction/abc" → NaN): don't even ask the server
    enabled: Number.isInteger(id) && id > 0,
    // Opened from the list: the row is already in a cached list page, so show it right
    // away while the fresh copy loads (instead of a spinner)
    placeholderData: () => {
      const lists = queryClient.getQueriesData<InfiniteData<Page<Transaction>>>({
        queryKey: qk.transactions.lists
      })
      for (const [, data] of lists) {
        const found = data?.pages.flatMap((page) => page.items).find((tx) => tx.id === id)
        if (found) return found
      }
      return undefined
    }
  })
}

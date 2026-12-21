import { qk } from '@expense/api-client'
import type { CategoryQuery } from '@expense/shared'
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

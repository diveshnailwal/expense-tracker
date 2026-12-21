import type { AxiosInstance } from 'axios'
import type {
  CreateTransactionInput,
  TransactionQuery,
  UpdateTransactionInput
} from '@expense/shared'
import type { IsoDate, MessageResponse, Page, Transaction } from './types'

// The "what to show" part of the query. cursor/limit are paging, not filters.
// Dates are ISO strings (not Date) so the filter can go straight into a React Query key.
export type TxFilter = Omit<TransactionQuery, 'cursor' | 'limit' | 'from' | 'to'> & {
  from?: IsoDate // inclusive
  to?: IsoDate // exclusive: for December send from=Dec 1, to=Jan 1
}

export type PageParams = {
  cursor?: string // nextCursor from the previous page; leave out for the first page
  limit?: number // 1–100, server default 20
}

export const createTransactionsApi = (http: AxiosInstance) => ({
  // Newest first, one page at a time
  list: async (filter: TxFilter = {}, page: PageParams = {}) => {
    const params = {
      ...filter,
      // An empty search box would send q="" → server rejects it (min 1 char)
      q: filter.q?.trim() || undefined,
      ...page
    }
    return (await http.get<Page<Transaction>>('/transactions', { params })).data
  },

  get: async (id: number) => (await http.get<Transaction>(`/transactions/${id}`)).data,

  // Server updates the account balance(s) in the same DB transaction
  create: async (input: CreateTransactionInput) =>
    (await http.post<Transaction>('/transactions', input)).data,

  // Only amount / note / merchant / categoryId / date can change
  update: async (id: number, input: UpdateTransactionInput) =>
    (await http.put<Transaction>(`/transactions/${id}`, input)).data,

  // Server reverses the balance change too
  remove: async (id: number) => (await http.delete<MessageResponse>(`/transactions/${id}`)).data
})

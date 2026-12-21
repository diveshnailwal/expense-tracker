import type { AxiosInstance } from 'axios'
import type { CreateAccountInput, UpdateAccountInput } from '@expense/shared'
import type { Account, MessageResponse, Money } from './types'

// The schema gives balance a default ('0'), so its inferred type makes it required.
// When sending, it's optional — the server fills it in.
export type NewAccount = Omit<CreateAccountInput, 'balance'> & { balance?: Money }

export const createAccountsApi = (http: AxiosInstance) => ({
  // Archived accounts are not included
  list: async () => (await http.get<Account[]>('/accounts')).data,

  create: async (input: NewAccount) => (await http.post<Account>('/accounts', input)).data,

  // Only name / icon / color — balance changes only through transactions
  update: async (id: number, input: UpdateAccountInput) =>
    (await http.put<Account>(`/accounts/${id}`, input)).data,

  // Soft delete: the server sets isArchived, old transactions still point to it
  archive: async (id: number) => (await http.delete<MessageResponse>(`/accounts/${id}`)).data
})

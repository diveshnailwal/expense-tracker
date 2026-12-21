import type { AxiosInstance } from 'axios'
import { createAccountsApi } from './accounts'
import { createAuthApi } from './auth'
import { createCategoriesApi } from './categories'
import { createHttpClient, type ApiClientOptions } from './client'
import { createTransactionsApi } from './transactions'

export type { NewAccount } from './accounts'
export type { ApiClientOptions } from './client'
export * from './errors'
export type { PageParams, TxFilter } from './transactions'
export * from './types'

// Written out explicitly: the .d.ts we publish must be able to name every type it uses
export type Api = {
  http: AxiosInstance
  auth: ReturnType<typeof createAuthApi>
  accounts: ReturnType<typeof createAccountsApi>
  categories: ReturnType<typeof createCategoriesApi>
  transactions: ReturnType<typeof createTransactionsApi>
}

// One object the app imports: api.auth.login(...), api.http.get(...)
export const createApi = (options: ApiClientOptions): Api => {
  const http = createHttpClient(options)

  return {
    http,
    auth: createAuthApi(http, options.storage),
    accounts: createAccountsApi(http),
    categories: createCategoriesApi(http),
    transactions: createTransactionsApi(http)
  }
}

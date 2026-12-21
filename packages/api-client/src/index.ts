import type { AxiosInstance } from 'axios'
import { createAuthApi } from './auth'
import { createHttpClient, type ApiClientOptions } from './client'

export type { ApiClientOptions } from './client'
export * from './errors'
export * from './types'

// Written out explicitly: the .d.ts we publish must be able to name every type it uses
export type Api = {
  http: AxiosInstance
  auth: ReturnType<typeof createAuthApi>
}

// One object the app imports: api.auth.login(...), api.http.get(...)
export const createApi = (options: ApiClientOptions): Api => {
  const http = createHttpClient(options)

  return {
    http,
    auth: createAuthApi(http, options.storage)
  }
}

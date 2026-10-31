import axios, { AxiosError, type AxiosInstance, type InternalAxiosRequestConfig } from 'axios'
import type { Tokens, TokenStorage } from './types'

export type ApiClientOptions = {
  baseURL: string
  storage: TokenStorage
  // Called when the refresh token is rejected — the app should go to the login screen
  onSessionExpired?: () => void
}

type RetriableRequest = InternalAxiosRequestConfig & { _retry?: boolean }

// A 401 from these means "wrong credentials", not "token expired" — never refresh for them
const NO_REFRESH = ['/auth/login', '/auth/register', '/auth/refresh']

export const createHttpClient = ({
  baseURL,
  storage,
  onSessionExpired
}: ApiClientOptions): AxiosInstance => {
  const http = axios.create({ baseURL, timeout: 15_000 })

  // 1. Attach the access token to every request
  http.interceptors.request.use(async (config) => {
    const tokens = await storage.get()
    if (tokens) config.headers.Authorization = `Bearer ${tokens.accessToken}`
    return config
  })

  // 2. Refresh ONCE, even if many requests fail with 401 at the same time.
  // The server treats a reused refresh token as theft, so parallel refreshes would log the user out.
  let refreshInFlight: Promise<Tokens | null> | null = null

  const refreshTokens = async (): Promise<Tokens | null> => {
    const current = await storage.get()
    if (!current) return null

    try {
      // Plain axios, not `http` — this call must skip our own interceptors
      const { data } = await axios.post<Tokens>(`${baseURL}/auth/refresh`, {
        refreshToken: current.refreshToken
      })
      const tokens = { accessToken: data.accessToken, refreshToken: data.refreshToken }
      await storage.set(tokens)
      return tokens
    } catch (err) {
      // Only a rejected refresh token ends the session — being offline must not log the user out
      if (axios.isAxiosError(err) && err.response?.status === 401) {
        await storage.clear()
        onSessionExpired?.()
      }
      return null
    }
  }

  http.interceptors.response.use(undefined, async (error: AxiosError) => {
    const request = error.config as RetriableRequest | undefined
    const isAuthCall = NO_REFRESH.some((path) => request?.url?.startsWith(path))

    if (error.response?.status !== 401 || !request || request._retry || isAuthCall) {
      throw error
    }
    request._retry = true

    // Everyone who arrives while a refresh is running waits for that same promise
    refreshInFlight ??= refreshTokens().finally(() => {
      refreshInFlight = null
    })
    const tokens = await refreshInFlight
    if (!tokens) throw error

    request.headers.Authorization = `Bearer ${tokens.accessToken}`
    return http(request)
  })

  return http
}

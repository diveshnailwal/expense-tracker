import type { AxiosInstance } from 'axios'
import type { LoginInput, RegisterInput } from '@expense/shared'
import type { AuthResponse, PublicUser, TokenStorage } from './types'

export const createAuthApi = (http: AxiosInstance, storage: TokenStorage) => {
  const saveSession = async ({ accessToken, refreshToken, user }: AuthResponse) => {
    await storage.set({ accessToken, refreshToken })
    return user
  }

  return {
    login: async (input: LoginInput) =>
      saveSession((await http.post<AuthResponse>('/auth/login', input)).data),

    register: async (input: RegisterInput) =>
      saveSession((await http.post<AuthResponse>('/auth/register', input)).data),

    me: async () => (await http.get<PublicUser>('/auth/me')).data,

    logout: async () => {
      const tokens = await storage.get()
      // Best effort: even if the server call fails (offline), the local session is cleared
      if (tokens)
        await http.post('/auth/logout', { refreshToken: tokens.refreshToken }).catch(() => {})
      await storage.clear()
    }
  }
}

import { api, tokenStorage } from './api'
import { useAuthStore } from './auth-store'
import type { LoginInput, RegisterInput } from '@expense/shared'

// Runs once on app start: decides signedIn / signedOut
export const restoreSession = async () => {
  const { signIn, signOut } = useAuthStore.getState()

  if (!(await tokenStorage.get())) return signOut()

  try {
    signIn(await api.auth.me())
  } catch {
    // api-client deletes the tokens only when the refresh token is rejected.
    // Tokens gone → really logged out. Tokens still there → just offline / server down.
    if (!(await tokenStorage.get())) return signOut()
    signIn(null)
  }
}
// Saves tokens (inside api-client), then flips the store → the router guard does the navigation
export const login = async (input: LoginInput) => {
  useAuthStore.getState().signIn(await api.auth.login(input))
}
// Same as login: api-client saves tokens, store flip triggers navigation
export const register = async (input: RegisterInput) => {
  useAuthStore.getState().signIn(await api.auth.register(input))
}
export const logout = async () => {
  await api.auth.logout()
  useAuthStore.getState().signOut()
}

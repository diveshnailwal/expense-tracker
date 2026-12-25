import { api, tokenStorage } from './api'
import { useAuthStore } from './auth-store'
import { isOnboardingPending, markOnboardingPending } from './onboarding'
import type { PublicUser } from '@expense/api-client'
import type { LoginInput, RegisterInput } from '@expense/shared'

// Set the onboarding flag BEFORE signing in: (app) then mounts straight on the right
// screen, instead of showing Home for a moment and jumping to the setup screen
const enter = async (user: PublicUser, isNew = false) => {
  const { signIn, setNeedsOnboarding } = useAuthStore.getState()
  if (isNew) await markOnboardingPending(user.id)
  setNeedsOnboarding(isNew || (await isOnboardingPending(user.id)))
  signIn(user)
}

// Runs once on app start: decides signedIn / signedOut
export const restoreSession = async () => {
  const { signIn, signOut } = useAuthStore.getState()

  if (!(await tokenStorage.get())) return signOut()

  try {
    await enter(await api.auth.me())
  } catch {
    // api-client deletes the tokens only when the refresh token is rejected.
    // Tokens gone → really logged out. Tokens still there → just offline / server down.
    // (Offline: no onboarding. Adding accounts needs the server anyway.)
    if (!(await tokenStorage.get())) return signOut()
    signIn(null)
  }
}
// Saves tokens (inside api-client), then flips the store → the router guard does the navigation
export const login = async (input: LoginInput) => {
  await enter(await api.auth.login(input))
}
// Same as login, plus the setup screen for the new user
export const register = async (input: RegisterInput) => {
  await enter(await api.auth.register(input), true)
}
export const logout = async () => {
  await api.auth.logout()
  useAuthStore.getState().signOut()
}

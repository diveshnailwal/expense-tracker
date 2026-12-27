import type { PublicUser } from '@expense/api-client'
import { create } from 'zustand'
import { persister, queryClient } from './query-client'
import { storage } from './storage'

type AuthStatus = 'loading' | 'signedIn' | 'signedOut'

type AuthState = {
  status: AuthStatus
  // null while signed out, or when signed in offline and /auth/me could not be reached
  user: PublicUser | null
  // true right after sign-up until the user finishes (or skips) the setup screen
  needsOnboarding: boolean
  signIn: (user: PublicUser | null) => void
  signOut: () => void
  setNeedsOnboarding: (value: boolean) => void
}

// The last user the server gave us, saved on the phone, so the next app start can open
// signed in right away instead of waiting for /auth/me
const USER_KEY = 'auth.user'

export const loadSavedUser = (): PublicUser | null => {
  const raw = storage.getString(USER_KEY)
  if (!raw) return null
  try {
    return JSON.parse(raw) as PublicUser
  } catch {
    // A broken value must not crash app start (status would stay 'loading' forever)
    return null
  }
}

// Only state + plain setters. No API calls here, so api.ts can import this file without a cycle.
export const useAuthStore = create<AuthState>()((set) => ({
  status: 'loading',
  user: null,
  needsOnboarding: false,
  signIn: (user) => {
    set({ status: 'signedIn', user })
    // null = offline, user unknown: keep the copy we already have
    if (user) storage.set(USER_KEY, JSON.stringify(user))
  },
  setNeedsOnboarding: (value) => set({ needsOnboarding: value }),
  signOut: () => {
    set({ status: 'signedOut', user: null, needsOnboarding: false })
    storage.remove(USER_KEY)
    // Wipe cached data, so the next user never sees the previous user's expenses
    queryClient.clear()
    // ...and the copy saved on the phone (the 1s-delayed save could miss a quick app kill)
    void persister.removeClient()
  }
}))

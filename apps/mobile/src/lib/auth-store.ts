import type { PublicUser } from '@expense/api-client'
import { create } from 'zustand'
import { queryClient } from './query-client'

type AuthStatus = 'loading' | 'signedIn' | 'signedOut'

type AuthState = {
  status: AuthStatus
  // null while signed out, or when signed in offline and /auth/me could not be reached
  user: PublicUser | null
  signIn: (user: PublicUser | null) => void
  signOut: () => void
}

// Only state + plain setters. No API calls here, so api.ts can import this file without a cycle.
export const useAuthStore = create<AuthState>()((set) => ({
  status: 'loading',
  user: null,
  signIn: (user) => set({ status: 'signedIn', user }),
  signOut: () => {
    set({ status: 'signedOut', user: null })
    // Wipe cached data, so the next user never sees the previous user's expenses
    queryClient.clear()
  }
}))

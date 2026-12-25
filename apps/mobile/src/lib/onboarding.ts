import * as SecureStore from 'expo-secure-store'
import { useAuthStore } from './auth-store'

// "This user still has to see the setup screen", saved on the phone so that closing the
// app halfway through brings it back next time. Not secret, but SecureStore is the
// key-value storage we already have (no extra package for one flag).
// The value is the user's id: another account logging in on this phone isn't affected.
const KEY = 'onboarding.pending'

export const markOnboardingPending = (userId: number) =>
  SecureStore.setItemAsync(KEY, String(userId))

export const isOnboardingPending = async (userId: number) =>
  (await SecureStore.getItemAsync(KEY)) === String(userId)

// Done or skipped: forget the flag, and the (app) guard switches to the tabs by itself
export const finishOnboarding = async () => {
  await SecureStore.deleteItemAsync(KEY)
  useAuthStore.getState().setNeedsOnboarding(false)
}

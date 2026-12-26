import { createApi, type Tokens, type TokenStorage } from '@expense/api-client'
import Constants from 'expo-constants'
import * as SecureStore from 'expo-secure-store'
import { AppState } from 'react-native'
import { useAuthStore } from './auth-store'

const TOKENS_KEY = 'auth.tokens'

// Tokens go in the OS keychain (iOS) / keystore (Android), not plain app storage
export const tokenStorage: TokenStorage = {
  get: async () => {
    const raw = await SecureStore.getItemAsync(TOKENS_KEY)
    return raw ? (JSON.parse(raw) as Tokens) : null
  },
  set: (tokens) => SecureStore.setItemAsync(TOKENS_KEY, JSON.stringify(tokens)),
  clear: () => SecureStore.deleteItemAsync(TOKENS_KEY)
}

// In dev, Metro runs on the Mac — so the Mac's LAN IP is in hostUri (e.g. "192.168.1.5:8081").
// The API runs on the same Mac, port 5000. Set EXPO_PUBLIC_API_URL to override (e.g. production).
const devHost = Constants.expoConfig?.hostUri?.split(':')[0] ?? 'localhost'
export const API_URL = process.env.EXPO_PUBLIC_API_URL ?? `http://${devHost}:5000/api`
// Dev only: shows in the Metro terminal which server the app is talking to
if (__DEV__) console.log(`API: ${API_URL}`)
export const api = createApi({
  baseURL: API_URL,
  storage: tokenStorage,
  // Refresh token rejected → api-client already cleared tokens; we just flip the UI to logged out
  onSessionExpired: () => useAuthStore.getState().signOut()
})

// Render's free server sleeps after 15 min without traffic and takes ~30-60 s to wake up.
// Poke it the moment the app opens or comes back to the foreground, so it's awake (or
// almost) by the time the user saves something. Fire-and-forget: the result doesn't matter.
const wakeServer = () => {
  fetch(`${API_URL}/health`).catch(() => {
    // Offline or still waking: fine, the real requests will retry or show an error
  })
}
wakeServer()
AppState.addEventListener('change', (state) => {
  if (state === 'active') wakeServer()
})

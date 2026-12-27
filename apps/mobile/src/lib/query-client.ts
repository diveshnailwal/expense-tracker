import { toApiError } from '@expense/api-client'
import NetInfo from '@react-native-community/netinfo'
import { createAsyncStoragePersister } from '@tanstack/query-async-storage-persister'
import { focusManager, onlineManager, QueryClient } from '@tanstack/react-query'
import { AppState, Platform } from 'react-native'
import { queryCacheStorage } from './storage'

// The cache saved on the phone is trusted for 24h. Older than that → thrown away on app start
export const CACHE_MAX_AGE = 24 * 60 * 60 * 1000
// Bump this when the shape of cached API data changes → every phone drops its old saved cache
export const CACHE_BUSTER = '1'

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // How long an unused query stays in memory. Must be >= CACHE_MAX_AGE, otherwise
      // queries are deleted from memory (and so from the saved copy) before they could be restored
      gcTime: CACHE_MAX_AGE,
      // Data counts as "fresh" for 30s → no refetch on every screen mount
      staleTime: 30_000,
      // 4xx won't fix itself on retry (bad input / no access). Retry only offline / 5xx, max 2 times
      retry: (failureCount, error) => {
        const { status } = toApiError(error)
        if (status !== null && status < 500) return false
        return failureCount < 2
      }
    },
    mutations: {
      // A retried create could be saved twice (the first try may have reached the server).
      // Only "add expense" retries: it has an idempotency key (clientId), see mutations.ts
      retry: false,
      // Offline → fail at once with "Could not reach the server" (as before), instead of
      // waiting for the network. Only "add expense" will opt in to waiting (10.3b)
      networkMode: 'always'
    }
  }
})

// Writes the whole query cache to MMKV (at most once per second) and reads it back on app start
export const persister = createAsyncStoragePersister({ storage: queryCacheStorage })

// RN has no browser "window focus" — tell React Query when the app comes back to foreground
AppState.addEventListener('change', (state) => {
  if (Platform.OS !== 'web') focusManager.setFocused(state === 'active')
})

// After the saved cache is restored (PersistQueryClientProvider onSuccess): send the expenses
// that were queued offline before the app was closed.
// onlineManager says "online" until NetInfo's first answer arrives, so ask NetInfo first:
// otherwise a queued expense could be sent while still offline, fail, and be lost.
export const resumeQueuedSaves = async () => {
  const { isConnected } = await NetInfo.fetch()
  onlineManager.setOnline(!!isConnected)
  // Offline: they stay paused, and React Query sends them by itself once back online
  await queryClient.resumePausedMutations()
}

// RN has no browser "online/offline" events either — NetInfo tells React Query.
// Offline: queries pause instead of failing; back online: paused work resumes, queries refetch
onlineManager.setEventListener((setOnline) =>
  NetInfo.addEventListener((state) => {
    setOnline(!!state.isConnected)
  })
)

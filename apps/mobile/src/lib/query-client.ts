import { toApiError } from '@expense/api-client'
import { createAsyncStoragePersister } from '@tanstack/query-async-storage-persister'
import { focusManager, QueryClient } from '@tanstack/react-query'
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
    // A failed "add expense" must not be silently sent twice
    mutations: { retry: false }
  }
})

// Writes the whole query cache to MMKV (at most once per second) and reads it back on app start
export const persister = createAsyncStoragePersister({ storage: queryCacheStorage })

// RN has no browser "window focus" — tell React Query when the app comes back to foreground
AppState.addEventListener('change', (state) => {
  if (Platform.OS !== 'web') focusManager.setFocused(state === 'active')
})

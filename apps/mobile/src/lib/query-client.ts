import { toApiError } from '@expense/api-client'
import { focusManager, QueryClient } from '@tanstack/react-query'
import { AppState, Platform } from 'react-native'

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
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

// RN has no browser "window focus" — tell React Query when the app comes back to foreground
AppState.addEventListener('change', (state) => {
  if (Platform.OS !== 'web') focusManager.setFocused(state === 'active')
})

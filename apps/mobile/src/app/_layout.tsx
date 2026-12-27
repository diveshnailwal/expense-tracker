import { Stack, ThemeProvider } from 'expo-router'
import * as SplashScreen from 'expo-splash-screen'
import { StatusBar } from 'expo-status-bar'
import * as SystemUI from 'expo-system-ui'
import { useEffect } from 'react'
import { useAuthStore } from '@/lib/auth-store'
import { restoreSession } from '@/lib/session'
import { PersistQueryClientProvider } from '@tanstack/react-query-persist-client'
import { setupMutationDefaults } from '@/lib/mutations'
import {
  CACHE_BUSTER,
  CACHE_MAX_AGE,
  persister,
  queryClient,
  resumeQueuedSaves
} from '@/lib/query-client'
import { navigationThemes, useTheme } from '@/theme'

// Module scope (not inside the component) so it runs before the first render
void SplashScreen.preventAutoHideAsync()

// Before the saved cache is restored: expenses queued offline need their function back
setupMutationDefaults()

export default function RootLayout() {
  const status = useAuthStore((s) => s.status)
  const t = useTheme()

  useEffect(() => {
    void restoreSession()
  }, [])

  useEffect(() => {
    if (status !== 'loading') SplashScreen.hide()
  }, [status])

  // The native view behind every screen. Default is white, which flashes during
  // screen transitions and keyboard animations in dark mode. Re-runs when the scheme flips.
  useEffect(() => {
    void SystemUI.setBackgroundColorAsync(t.colors.background)
  }, [t.colors.background])

  // Splash is still on screen — render nothing, so no login screen flashes
  if (status === 'loading') return null

  return (
    // Like QueryClientProvider, plus: restores the saved cache on start (queries wait for it,
    // so they don't fetch twice) and keeps saving every change to the phone
    <PersistQueryClientProvider
      client={queryClient}
      persistOptions={{ persister, maxAge: CACHE_MAX_AGE, buster: CACHE_BUSTER }}
      onSuccess={resumeQueuedSaves}
    >
      {/* Headers, back buttons and screen backgrounds drawn by expo-router use our colors */}
      <ThemeProvider value={navigationThemes[t.scheme]}>
        {/* auto = dark icons on light screens, light icons on dark screens */}
        <StatusBar style="auto" />
        <Stack screenOptions={{ headerShown: false }}>
          <Stack.Protected guard={status === 'signedIn'} redirectTo="/login">
            <Stack.Screen name="(app)" />
          </Stack.Protected>
          <Stack.Protected guard={status === 'signedOut'}>
            <Stack.Screen name="(auth)" />
          </Stack.Protected>
        </Stack>
      </ThemeProvider>
    </PersistQueryClientProvider>
  )
}

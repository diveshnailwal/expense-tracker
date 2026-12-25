import { Stack, ThemeProvider } from 'expo-router'
import * as SplashScreen from 'expo-splash-screen'
import { StatusBar } from 'expo-status-bar'
import * as SystemUI from 'expo-system-ui'
import { useEffect } from 'react'
import { useAuthStore } from '@/lib/auth-store'
import { restoreSession } from '@/lib/session'
import { QueryClientProvider } from '@tanstack/react-query'
import { queryClient } from '@/lib/query-client'
import { navigationThemes, useTheme } from '@/theme'

// Module scope (not inside the component) so it runs before the first render
void SplashScreen.preventAutoHideAsync()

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
    <QueryClientProvider client={queryClient}>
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
    </QueryClientProvider>
  )
}

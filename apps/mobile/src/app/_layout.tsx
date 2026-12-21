import { Stack } from 'expo-router'
import * as SplashScreen from 'expo-splash-screen'
import { useEffect } from 'react'
import { useAuthStore } from '@/lib/auth-store'
import { restoreSession } from '@/lib/session'
import { QueryClientProvider } from '@tanstack/react-query'
import { queryClient } from '@/lib/query-client'

// Module scope (not inside the component) so it runs before the first render
void SplashScreen.preventAutoHideAsync()

export default function RootLayout() {
  const status = useAuthStore((s) => s.status)

  useEffect(() => {
    void restoreSession()
  }, [])

  useEffect(() => {
    if (status !== 'loading') SplashScreen.hide()
  }, [status])

  // Splash is still on screen — render nothing, so no login screen flashes
  if (status === 'loading') return null

  return (
    <QueryClientProvider client={queryClient}>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Protected guard={status === 'signedIn'} redirectTo="/login">
          <Stack.Screen name="(app)" />
        </Stack.Protected>
        <Stack.Protected guard={status === 'signedOut'}>
          <Stack.Screen name="(auth)" />
        </Stack.Protected>
      </Stack>
    </QueryClientProvider>
  )
}

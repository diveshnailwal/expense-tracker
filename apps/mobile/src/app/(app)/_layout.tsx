import { Stack } from 'expo-router'
import { useAuthStore } from '@/lib/auth-store'
import { useTheme } from '@/theme'

// The screen this Stack starts from, and falls back to. Without it, expo-router picks the
// first route in the folder, which could be a modal like account/[id]
export const unstable_settings = { anchor: '(tabs)' }

export default function AppLayout() {
  const t = useTheme()
  const needsOnboarding = useAuthStore((s) => s.needsOnboarding)

  return (
    <Stack
      screenOptions={{
        // A background color makes the header solid. Without one, iOS 26 draws a see-through
        // "glass" header and the screen starts BEHIND it (the list's first rows were hidden).
        // Same color as the screen + no shadow line → header and screen look like one surface.
        headerStyle: { backgroundColor: t.colors.background },
        headerShadowVisible: false,
        // Android puts the title on the left by default (iOS centers it). Same on both
        headerTitleAlign: 'center'
      }}
    >
      {/* Right after sign-up only the setup screen exists; afterwards only the app.
          Same idea as the auth guard in the root layout: flipping needsOnboarding
          is the navigation, no router.replace needed */}
      <Stack.Protected guard={!needsOnboarding} redirectTo="/onboarding">
        {/* The tab screens. Each tab draws its own header, so this Stack's header is hidden */}
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        {/* Modals live in this Stack, ABOVE the tabs, so they cover the tab bar.
            iOS: card slides up, swipe down closes. Android: slides over, back closes */}
        <Stack.Screen name="add" options={{ presentation: 'modal', title: 'Add expense' }} />
        <Stack.Screen
          name="transaction/[id]"
          options={{ presentation: 'modal', title: 'Edit transaction' }}
        />
        <Stack.Screen
          name="account/new"
          options={{ presentation: 'modal', title: 'New account' }}
        />
        <Stack.Screen
          name="account/[id]"
          options={{ presentation: 'modal', title: 'Edit account' }}
        />
        <Stack.Screen name="budget/new" options={{ presentation: 'modal', title: 'New budget' }} />
        <Stack.Screen
          name="budget/[id]"
          options={{ presentation: 'modal', title: 'Edit budget' }}
        />
        {/* Normal pushed screens (back arrow), above the tabs */}
        <Stack.Screen name="settings" options={{ title: 'Settings' }} />
        <Stack.Screen name="categories" options={{ title: 'Categories' }} />
        <Stack.Screen
          name="category/new"
          options={{ presentation: 'modal', title: 'New category' }}
        />
        <Stack.Screen
          name="category/[id]"
          options={{ presentation: 'modal', title: 'Edit category' }}
        />
      </Stack.Protected>
      <Stack.Protected guard={needsOnboarding} redirectTo="/">
        {/* No header, and no swipe-back to an app that isn't there yet */}
        <Stack.Screen name="onboarding" options={{ headerShown: false, gestureEnabled: false }} />
      </Stack.Protected>
    </Stack>
  )
}

import { Stack } from 'expo-router'
import { useTheme } from '@/theme'

export default function AppLayout() {
  const t = useTheme()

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
      {/* Home draws its own header (greeting + avatar), so the default one is hidden */}
      <Stack.Screen name="index" options={{ headerShown: false }} />
      {/* iOS: card slides up from the bottom, swipe down to close. Android: slides over, back closes */}
      <Stack.Screen name="add" options={{ presentation: 'modal', title: 'Add expense' }} />
      <Stack.Screen name="transactions" options={{ title: 'Transactions' }} />
      <Stack.Screen
        name="transaction/[id]"
        options={{ presentation: 'modal', title: 'Edit transaction' }}
      />
    </Stack>
  )
}

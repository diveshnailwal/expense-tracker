import { Stack } from 'expo-router'

export default function AppLayout() {
  return (
    <Stack>
      {/* Home draws its own header (greeting + avatar), so the default one is hidden */}
      <Stack.Screen name="index" options={{ headerShown: false }} />
      {/* iOS: card slides up from the bottom, swipe down to close. Android: slides over, back closes */}
      <Stack.Screen name="add" options={{ presentation: 'modal', title: 'Add expense' }} />
    </Stack>
  )
}

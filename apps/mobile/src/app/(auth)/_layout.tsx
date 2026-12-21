import { Stack } from 'expo-router'

// Screens of the logged-out area. The first one listed is where a signed-out user lands.
export default function AuthLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="login" />
      <Stack.Screen name="register" />
    </Stack>
  )
}

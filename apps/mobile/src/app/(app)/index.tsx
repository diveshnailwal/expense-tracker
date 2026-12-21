import { Pressable, StyleSheet, Text, View } from 'react-native'
import { useAuthStore } from '@/lib/auth-store'
import { logout } from '@/lib/session'

// Temporary home: proves login worked. The real Home screen comes in Step 5.
export default function HomeScreen() {
  const user = useAuthStore((s) => s.user)

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Hi {user?.name ?? 'there'} 👋</Text>
      <Pressable style={styles.button} onPress={() => void logout()}>
        <Text style={styles.buttonText}>Log out</Text>
      </Pressable>
    </View>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 16, padding: 24 },
  title: { fontSize: 24, fontWeight: '700' },
  button: {
    backgroundColor: '#DC2626',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 8
  },
  buttonText: { color: 'white', fontWeight: '600' }
})

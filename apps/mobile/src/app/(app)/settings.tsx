import { useRouter } from 'expo-router'
import { Alert, Pressable, ScrollView, Text, View } from 'react-native'
import { Button } from '@/components/Button'
import { Card } from '@/components/Card'
import { Icon } from '@/components/Icon'
import { useAuthStore } from '@/lib/auth-store'
import { countExpenses, usePendingExpenses } from '@/lib/network'
import { logout } from '@/lib/session'
import { makeStyles, useTheme, withAlpha } from '@/theme'
import { icons } from '@/theme/icons'

export default function SettingsScreen() {
  const t = useTheme()
  const styles = useStyles()
  const router = useRouter()
  // null when signed in offline (the profile couldn't be loaded)
  const user = useAuthStore((s) => s.user)
  const pending = usePendingExpenses()

  const confirmLogout = () => {
    // Logging out wipes the cache, and with it expenses still waiting to be sent
    const message =
      pending > 0
        ? `${countExpenses(pending)} haven't reached the server yet. Logging out deletes them from this phone.`
        : "You'll need to log in again to see your expenses."
    Alert.alert('Log out?', message, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: pending > 0 ? 'Log out anyway' : 'Log out',
        style: 'destructive',
        onPress: () => void logout()
      }
    ])
  }

  return (
    <ScrollView contentContainerStyle={styles.content}>
      <Card style={styles.profile}>
        <View
          style={[
            styles.avatar,
            { backgroundColor: withAlpha(t.colors.primary, t.scheme === 'dark' ? 0.25 : 0.14) }
          ]}
        >
          <Text style={styles.avatarText}>{user?.name.charAt(0).toUpperCase() ?? '?'}</Text>
        </View>
        <View style={styles.profileText}>
          <Text style={styles.name} numberOfLines={1}>
            {user?.name ?? 'Offline'}
          </Text>
          <Text style={styles.email} numberOfLines={1}>
            {user?.email ?? 'Profile loads when you are back online'}
          </Text>
        </View>
      </Card>

      <Card padded={false}>
        <Pressable
          onPress={() => router.push('/categories')}
          accessibilityRole="button"
          style={({ pressed }) => [styles.row, pressed && styles.pressed]}
        >
          <Icon name={icons.categories} size={20} color={t.colors.primaryText} />
          <Text style={styles.rowText}>Categories</Text>
          <Icon name={icons.next} size={16} color={t.colors.textMuted} />
        </Pressable>
      </Card>

      {/* Moved here from Home's avatar, where a tap logged you out by surprise */}
      <Button title="Log out" variant="danger" onPress={confirmLogout} />
    </ScrollView>
  )
}

const useStyles = makeStyles((t) => ({
  content: { padding: t.spacing.lg, gap: t.spacing.xl },
  profile: { flexDirection: 'row', alignItems: 'center', gap: t.spacing.md },
  avatar: {
    width: 52,
    height: 52,
    borderRadius: t.radius.pill,
    alignItems: 'center',
    justifyContent: 'center'
  },
  avatarText: { ...t.type.title, color: t.colors.primaryText },
  profileText: { flex: 1, gap: t.spacing.xs },
  name: { ...t.type.headline, color: t.colors.text },
  email: { ...t.type.caption, color: t.colors.textMuted },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.spacing.md,
    minHeight: 52,
    paddingHorizontal: t.spacing.lg
  },
  rowText: { ...t.type.body, color: t.colors.text, flex: 1 },
  pressed: { opacity: 0.6 }
}))

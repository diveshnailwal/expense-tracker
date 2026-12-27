import { toApiError } from '@expense/api-client'
import { ActivityIndicator, Text, View } from 'react-native'
import { useIsOnline } from '@/lib/network'
import { makeStyles, useTheme } from '@/theme'
import { icons } from '@/theme/icons'
import { Button } from './Button'
import { Icon } from './Icon'

// Full-screen states for a screen whose data isn't there yet

export function LoadingView() {
  const t = useTheme()
  const styles = useStyles()
  const online = useIsOnline()

  // Offline, a query with nothing cached doesn't fail: it waits (paused) for the network.
  // Say so, instead of a spinner that never stops
  if (!online) {
    return (
      <View style={styles.center}>
        <Icon name={icons.offline} size={28} color={t.colors.textMuted} />
        <Text style={styles.title}>You're offline</Text>
        <Text style={styles.text}>This loads when you're back online.</Text>
      </View>
    )
  }

  return (
    <View style={styles.center}>
      <ActivityIndicator color={t.colors.primary} />
    </View>
  )
}

// First load failed and nothing is cached
export function ErrorView({ error, onRetry }: { error: unknown; onRetry: () => void }) {
  const styles = useStyles()

  return (
    <View style={styles.center}>
      <Text style={styles.title}>Couldn't load this</Text>
      <Text style={styles.text}>{toApiError(error).message}</Text>
      <Button title="Try again" variant="secondary" onPress={onRetry} />
    </View>
  )
}

const useStyles = makeStyles((t) => ({
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: t.spacing.md,
    padding: t.spacing.xl
  },
  title: { ...t.type.headline, color: t.colors.text },
  text: { ...t.type.body, color: t.colors.textMuted, textAlign: 'center' }
}))

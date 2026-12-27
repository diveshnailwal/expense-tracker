import { Text, View } from 'react-native'
import { countExpenses, useIsOnline, usePendingExpenses } from '@/lib/network'
import { makeStyles, useTheme, withAlpha } from '@/theme'
import { icons } from '@/theme/icons'
import { Icon } from './Icon'

// Top of the main screens while the phone has no network. Renders nothing when online.
export function OfflineBanner() {
  const t = useTheme()
  const styles = useStyles()
  const online = useIsOnline()
  const pending = usePendingExpenses()

  if (online) return null

  return (
    <View
      style={[
        styles.banner,
        { backgroundColor: withAlpha(t.colors.warning, t.scheme === 'dark' ? 0.16 : 0.12) }
      ]}
      accessibilityRole="alert"
    >
      <Icon name={icons.offline} size={20} color={t.colors.warning} />
      <View style={styles.text}>
        <Text style={styles.title}>You're offline</Text>
        {/* Plain text color, not muted: muted fails contrast on the amber tint (light mode) */}
        <Text style={styles.detail}>
          {pending > 0
            ? `${countExpenses(pending)} will sync when you're back online.`
            : 'Showing saved data. New expenses will sync later.'}
        </Text>
      </View>
    </View>
  )
}

const useStyles = makeStyles((t) => ({
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.spacing.md,
    padding: t.spacing.md,
    borderRadius: t.radius.md
  },
  text: { flex: 1, gap: 2 },
  title: { ...t.type.label, fontWeight: '600', color: t.colors.text },
  detail: { ...t.type.caption, color: t.colors.text }
}))

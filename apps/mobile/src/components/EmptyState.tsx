import { Text, View } from 'react-native'
import { makeStyles, useTheme } from '@/theme'
import type { IconName } from '@/theme/icons'
import { Icon } from './Icon'

// "Nothing here yet" block: Home sections and the transactions list both use it
export function EmptyState({ icon, text }: { icon: IconName; text: string }) {
  const t = useTheme()
  const styles = useStyles()

  return (
    <View style={styles.empty}>
      <Icon name={icon} size={28} color={t.colors.textMuted} />
      <Text style={styles.text}>{text}</Text>
    </View>
  )
}

const useStyles = makeStyles((t) => ({
  empty: { alignItems: 'center', gap: t.spacing.sm, paddingVertical: t.spacing.xl },
  text: { ...t.type.body, color: t.colors.textMuted, textAlign: 'center' }
}))

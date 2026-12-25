import { addMonths, formatMonth } from '@expense/shared'
import { Pressable, Text, View } from 'react-native'
import type { Period } from '@/lib/period'
import { makeStyles, useTheme } from '@/theme'
import { icons, type IconName } from '@/theme/icons'
import { Icon } from './Icon'

type Props = { period: Period; onChange: (period: Period) => void }

// ‹  December 2026  ›
export function MonthSwitcher({ period, onChange }: Props) {
  const styles = useStyles()

  return (
    <View style={styles.row}>
      <Arrow
        icon={icons.previous}
        label="Previous month"
        onPress={() => onChange(addMonths(period, -1))}
      />
      <Text style={styles.label} accessibilityRole="header">
        {formatMonth(period.month, period.year)}
      </Text>
      <Arrow icon={icons.next} label="Next month" onPress={() => onChange(addMonths(period, 1))} />
    </View>
  )
}

function Arrow({ icon, label, onPress }: { icon: IconName; label: string; onPress: () => void }) {
  const t = useTheme()
  const styles = useStyles()

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      hitSlop={t.spacing.sm}
      style={({ pressed }) => [styles.arrow, pressed && styles.pressed]}
    >
      <Icon name={icon} size={18} color={t.colors.primaryText} />
    </Pressable>
  )
}

const useStyles = makeStyles((t) => ({
  row: { flexDirection: 'row', alignItems: 'center', gap: t.spacing.md },
  // flex: 1 keeps the arrows at the edges whatever the month name's length
  label: { ...t.type.headline, color: t.colors.text, flex: 1, textAlign: 'center' },
  arrow: {
    width: 36,
    height: 36,
    borderRadius: t.radius.pill,
    backgroundColor: t.colors.surface,
    alignItems: 'center',
    justifyContent: 'center'
  },
  pressed: { opacity: 0.6 }
}))

import { ActivityIndicator, Pressable, Text } from 'react-native'
import { makeStyles, useTheme } from '@/theme'

type Props = {
  title: string
  onPress: () => void
  disabled?: boolean
  loading?: boolean
  // The main action (Save) is bold, the way out (Cancel) is not
  primary?: boolean
}

// Text button for the navigation header: "Cancel" on the left, "Save" on the right
export function HeaderButton({ title, onPress, disabled, loading, primary }: Props) {
  const t = useTheme()
  const styles = useStyles()

  if (loading) return <ActivityIndicator color={t.colors.primary} />

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      hitSlop={t.spacing.md}
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      style={({ pressed }) => pressed && styles.pressed}
    >
      <Text style={[styles.text, primary && styles.primary, disabled && styles.disabled]}>
        {title}
      </Text>
    </Pressable>
  )
}

const useStyles = makeStyles((t) => ({
  text: { ...t.type.body, color: t.colors.primaryText },
  primary: { fontWeight: '600' },
  disabled: { color: t.colors.textMuted },
  pressed: { opacity: 0.6 }
}))

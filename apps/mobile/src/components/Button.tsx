import { ActivityIndicator, Pressable, Text } from 'react-native'
import { makeStyles, useTheme, withAlpha } from '@/theme'

type Props = {
  title: string
  onPress: () => void
  // primary = the one main action on a screen; secondary = everything else;
  // danger = destroys something (delete)
  variant?: 'primary' | 'secondary' | 'danger'
  // Shows a spinner and blocks taps, so a slow request can't be sent twice
  loading?: boolean
  disabled?: boolean
}

export function Button({
  title,
  onPress,
  variant = 'primary',
  loading = false,
  disabled = false
}: Props) {
  const t = useTheme()
  const styles = useStyles()
  const off = loading || disabled
  const textColor = {
    primary: t.colors.onPrimary,
    secondary: t.colors.primaryText,
    danger: t.colors.expense
  }[variant]

  return (
    <Pressable
      onPress={onPress}
      disabled={off}
      accessibilityRole="button"
      accessibilityState={{ disabled: off, busy: loading }}
      // `pressed` comes from Pressable itself, no useState needed
      style={({ pressed }) => [
        styles.base,
        styles[variant],
        pressed && styles.pressed,
        off && styles.off
      ]}
    >
      {loading ? (
        <ActivityIndicator color={textColor} />
      ) : (
        <Text style={[styles.text, { color: textColor }]}>{title}</Text>
      )}
    </Pressable>
  )
}

const useStyles = makeStyles((t) => ({
  base: {
    minHeight: 52,
    paddingHorizontal: t.spacing.xl,
    borderRadius: t.radius.md,
    alignItems: 'center',
    justifyContent: 'center'
  },
  primary: { backgroundColor: t.colors.primary },
  secondary: { backgroundColor: withAlpha(t.colors.primary, t.scheme === 'dark' ? 0.2 : 0.1) },
  // Red text on the card color, not on a red tint: a tint drops light-mode contrast to 3.8
  danger: { backgroundColor: t.colors.surface },
  pressed: { transform: [{ scale: 0.98 }], opacity: 0.9 },
  off: { opacity: 0.5 },
  text: { ...t.type.headline }
}))

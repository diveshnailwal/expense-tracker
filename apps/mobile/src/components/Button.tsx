import { ActivityIndicator, Pressable, Text } from 'react-native'
import { makeStyles, useTheme, withAlpha } from '@/theme'

type Props = {
  title: string
  onPress: () => void
  // primary = the one main action on a screen; secondary = everything else
  variant?: 'primary' | 'secondary'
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
  const textColor = variant === 'primary' ? t.colors.onPrimary : t.colors.primaryText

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
  pressed: { transform: [{ scale: 0.98 }], opacity: 0.9 },
  off: { opacity: 0.5 },
  text: { ...t.type.headline }
}))

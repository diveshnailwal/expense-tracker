import { Pressable, Text } from 'react-native'
import { makeStyles } from '@/theme'

type Props = {
  label: string
  selected: boolean
  onPress: () => void
  accessibilityLabel?: string
}

// A pill you can select: account picker, list filters
export function Chip({ label, selected, onPress, accessibilityLabel }: Props) {
  const styles = useStyles()

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityState={{ selected }}
      style={({ pressed }) => [styles.pill, selected && styles.selected, pressed && styles.pressed]}
    >
      <Text style={[styles.text, selected && styles.textSelected]}>{label}</Text>
    </Pressable>
  )
}

const useStyles = makeStyles((t) => ({
  pill: {
    paddingHorizontal: t.spacing.lg,
    paddingVertical: t.spacing.sm,
    borderRadius: t.radius.pill,
    backgroundColor: t.colors.surfaceMuted
  },
  selected: { backgroundColor: t.colors.primary },
  pressed: { opacity: 0.7 },
  text: { ...t.type.label, color: t.colors.text },
  textSelected: { color: t.colors.onPrimary, fontWeight: '600' }
}))

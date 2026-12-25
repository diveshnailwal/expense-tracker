import { Pressable } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { makeStyles, useTheme } from '@/theme'
import type { IconName } from '@/theme/icons'
import { Icon } from './Icon'

// Exported so a screen can leave this much room at the bottom of its list
export const FAB_SIZE = 56

type Props = {
  icon: IconName
  // Screen readers read this, since the button has only an icon
  label: string
  onPress: () => void
}

// Floating action button: the screen's main action, pinned bottom-right above the content.
// The parent must be a flex: 1 container, because the button is positioned against it.
export function Fab({ icon, label, onPress }: Props) {
  const t = useTheme()
  const styles = useStyles()
  // Keeps the button above the home indicator / gesture bar
  const insets = useSafeAreaInsets()

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={({ pressed }) => [
        styles.fab,
        { bottom: insets.bottom + t.spacing.lg },
        pressed && styles.pressed
      ]}
    >
      <Icon name={icon} size={26} color={t.colors.onPrimary} />
    </Pressable>
  )
}

const useStyles = makeStyles((t) => ({
  fab: {
    position: 'absolute',
    right: t.spacing.xl,
    width: FAB_SIZE,
    height: FAB_SIZE,
    borderRadius: t.radius.pill,
    backgroundColor: t.colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    ...t.shadow.fab
  },
  pressed: { transform: [{ scale: 0.94 }] }
}))

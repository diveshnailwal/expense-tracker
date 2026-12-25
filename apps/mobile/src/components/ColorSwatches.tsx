import { Pressable, View } from 'react-native'
import { makeStyles, useTheme } from '@/theme'
import { icons } from '@/theme/icons'
import { Icon } from './Icon'

type Props = {
  colors: readonly string[]
  // null, or a color that isn't in the list (old categories) → nothing selected
  selected: string | null
  onSelect: (color: string) => void
}

// Round color dots; a check mark shows which one is picked
export function ColorSwatches({ colors, selected, onSelect }: Props) {
  const t = useTheme()
  const styles = useStyles()

  return (
    <View style={styles.row}>
      {colors.map((color, i) => {
        const isSelected = color === selected
        return (
          <Pressable
            key={color}
            onPress={() => onSelect(color)}
            accessibilityRole="button"
            // A hex code means nothing read aloud; the position at least tells them apart
            accessibilityLabel={`Color ${i + 1} of ${colors.length}`}
            accessibilityState={{ selected: isSelected }}
            hitSlop={t.spacing.xs}
            style={({ pressed }) => [
              styles.dot,
              { backgroundColor: color },
              pressed && styles.pressed
            ]}
          >
            {isSelected && <Icon name={icons.check} size={18} color={t.colors.onPrimary} />}
          </Pressable>
        )
      })}
    </View>
  )
}

const useStyles = makeStyles((t) => ({
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: t.spacing.md },
  dot: {
    width: 36,
    height: 36,
    borderRadius: t.radius.pill,
    alignItems: 'center',
    justifyContent: 'center'
  },
  pressed: { opacity: 0.7 }
}))

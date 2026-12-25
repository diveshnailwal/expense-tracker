import { Pressable, View } from 'react-native'
import { makeStyles, useTheme, withAlpha } from '@/theme'
import { categoryIcon } from '@/theme/icons'
import { Icon } from './Icon'

type Props = {
  names: string[]
  // null: an old category with no (known) icon → nothing selected
  selected: string | null
  // The category's color, so the picked tile already looks like the result
  color: string
  onSelect: (name: string) => void
}

// Tiles that wrap onto new lines; the chosen one is tinted with the category color
export function IconGrid({ names, selected, color, onSelect }: Props) {
  const t = useTheme()
  const styles = useStyles()

  return (
    <View style={styles.grid}>
      {names.map((name) => {
        const icon = categoryIcon(name)
        if (!icon) return null
        const isSelected = name === selected
        return (
          <Pressable
            key={name}
            onPress={() => onSelect(name)}
            accessibilityRole="button"
            accessibilityLabel={`Icon ${name.replace('-', ' ')}`}
            accessibilityState={{ selected: isSelected }}
            style={({ pressed }) => [
              styles.tile,
              isSelected && {
                backgroundColor: withAlpha(color, t.scheme === 'dark' ? 0.22 : 0.14),
                borderColor: color
              },
              pressed && styles.pressed
            ]}
          >
            <Icon name={icon} size={22} color={isSelected ? color : t.colors.textMuted} />
          </Pressable>
        )
      })}
    </View>
  )
}

const useStyles = makeStyles((t) => ({
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: t.spacing.sm },
  tile: {
    width: 48,
    height: 48,
    borderRadius: t.radius.md,
    borderWidth: 1.5,
    borderColor: 'transparent',
    backgroundColor: t.colors.surfaceMuted,
    alignItems: 'center',
    justifyContent: 'center'
  },
  pressed: { opacity: 0.7 }
}))

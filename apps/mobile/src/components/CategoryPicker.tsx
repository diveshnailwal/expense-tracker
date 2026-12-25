import type { Category } from '@expense/api-client'
import { Pressable, ScrollView, Text } from 'react-native'
import { makeStyles, withAlpha } from '@/theme'
import { CategoryIcon } from './CategoryIcon'

type Props = {
  categories: Category[]
  selectedId: number | null
  onSelect: (id: number) => void
}

// One horizontal row of category tiles. A row (not a full grid) keeps the numpad on the
// same screen, so adding an expense stays: type amount → tap category → Save.
export function CategoryPicker({ categories, selectedId, onSelect }: Props) {
  const styles = useStyles()

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.row}
    >
      {categories.map((c) => {
        const selected = c.id === selectedId
        return (
          <Pressable
            key={c.id}
            onPress={() => onSelect(c.id)}
            accessibilityRole="button"
            accessibilityLabel={c.name}
            accessibilityState={{ selected }}
            style={({ pressed }) => [
              styles.tile,
              selected && styles.selected,
              pressed && styles.pressed
            ]}
          >
            <CategoryIcon category={c} size={40} />
            <Text style={[styles.name, selected && styles.nameSelected]} numberOfLines={1}>
              {c.name}
            </Text>
          </Pressable>
        )
      })}
    </ScrollView>
  )
}

const useStyles = makeStyles((t) => ({
  row: { gap: t.spacing.sm, paddingHorizontal: t.spacing.xl },
  tile: {
    width: 76,
    alignItems: 'center',
    gap: t.spacing.xs,
    paddingVertical: t.spacing.sm,
    borderRadius: t.radius.md,
    borderWidth: 1.5,
    // Same border width when not selected, so selecting doesn't shift anything
    borderColor: 'transparent'
  },
  selected: {
    borderColor: t.colors.primary,
    backgroundColor: withAlpha(t.colors.primary, t.scheme === 'dark' ? 0.16 : 0.08)
  },
  pressed: { opacity: 0.7 },
  name: { ...t.type.caption, color: t.colors.textMuted },
  nameSelected: { color: t.colors.text, fontWeight: '600' }
}))

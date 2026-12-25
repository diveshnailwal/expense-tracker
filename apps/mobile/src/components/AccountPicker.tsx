import type { Account } from '@expense/api-client'
import { Pressable, ScrollView, Text } from 'react-native'
import { makeStyles } from '@/theme'

type Props = {
  accounts: Account[]
  selectedId: number | null
  onSelect: (id: number) => void
}

// Pills: "Cash" "HDFC" "Paytm". Usually the default is right, so this stays small.
export function AccountPicker({ accounts, selectedId, onSelect }: Props) {
  const styles = useStyles()

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.row}
    >
      {accounts.map((a) => {
        const selected = a.id === selectedId
        return (
          <Pressable
            key={a.id}
            onPress={() => onSelect(a.id)}
            accessibilityRole="button"
            accessibilityLabel={`Account ${a.name}`}
            accessibilityState={{ selected }}
            style={({ pressed }) => [
              styles.pill,
              selected && styles.selected,
              pressed && styles.pressed
            ]}
          >
            <Text style={[styles.text, selected && styles.textSelected]}>{a.name}</Text>
          </Pressable>
        )
      })}
    </ScrollView>
  )
}

const useStyles = makeStyles((t) => ({
  row: { gap: t.spacing.sm, paddingHorizontal: t.spacing.xl },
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

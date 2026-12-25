import { Pressable, Text, View } from 'react-native'
import type { NumpadKey } from '@/lib/amount-input'
import { makeStyles, useTheme } from '@/theme'
import { icons } from '@/theme/icons'
import { Icon } from './Icon'

const ROWS: NumpadKey[][] = [
  ['1', '2', '3'],
  ['4', '5', '6'],
  ['7', '8', '9'],
  ['.', '0', 'back']
]

type Props = {
  onKey: (key: NumpadKey) => void
  // Long-press on ⌫ clears everything
  onClear: () => void
}

// Only draws keys and reports presses. What a key does to the amount lives in
// lib/amount-input.ts, so the rules can be tested without rendering anything.
export function Numpad({ onKey, onClear }: Props) {
  const t = useTheme()
  const styles = useStyles()

  return (
    <View style={styles.pad}>
      {ROWS.map((row) => (
        <View key={row.join('')} style={styles.row}>
          {row.map((key) => (
            <Pressable
              key={key}
              onPress={() => onKey(key)}
              onLongPress={key === 'back' ? onClear : undefined}
              accessibilityRole="button"
              accessibilityLabel={key === 'back' ? 'Delete' : key === '.' ? 'Decimal point' : key}
              accessibilityHint={key === 'back' ? 'Long press to clear' : undefined}
              style={({ pressed }) => [styles.key, pressed && styles.pressed]}
            >
              {key === 'back' ? (
                <Icon name={icons.backspace} size={24} color={t.colors.text} />
              ) : (
                <Text style={styles.keyText}>{key}</Text>
              )}
            </Pressable>
          ))}
        </View>
      ))}
    </View>
  )
}

const useStyles = makeStyles((t) => ({
  pad: { gap: t.spacing.sm },
  row: { flexDirection: 'row', gap: t.spacing.sm },
  key: {
    flex: 1,
    height: 56,
    borderRadius: t.radius.md,
    alignItems: 'center',
    justifyContent: 'center'
  },
  // No box until pressed: a calm pad, but the finger still gets feedback
  pressed: { backgroundColor: t.colors.surfaceMuted },
  keyText: { ...t.type.title, fontWeight: '500', color: t.colors.text }
}))

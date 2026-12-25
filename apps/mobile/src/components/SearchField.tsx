import { Pressable, TextInput, View } from 'react-native'
import { makeStyles, useTheme } from '@/theme'
import { icons } from '@/theme/icons'
import { Icon } from './Icon'

type Props = {
  value: string
  onChangeText: (text: string) => void
  placeholder: string
}

// Rounded search box: magnifier on the left, clear (x) on the right while there is text
export function SearchField({ value, onChangeText, placeholder }: Props) {
  const t = useTheme()
  const styles = useStyles()

  return (
    <View style={styles.box}>
      <Icon name={icons.search} size={18} color={t.colors.textMuted} />
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={t.colors.textMuted}
        style={styles.input}
        returnKeyType="search"
        autoCorrect={false}
        autoCapitalize="none"
        // Caret and selected text in the brand color
        selectionColor={t.colors.primary}
        accessibilityLabel="Search transactions"
      />
      {value.length > 0 && (
        <Pressable
          onPress={() => onChangeText('')}
          hitSlop={t.spacing.sm}
          accessibilityRole="button"
          accessibilityLabel="Clear search"
        >
          <Icon name={icons.clearText} size={18} color={t.colors.textMuted} />
        </Pressable>
      )}
    </View>
  )
}

const useStyles = makeStyles((t) => ({
  box: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.spacing.sm,
    minHeight: 44,
    paddingHorizontal: t.spacing.md,
    borderRadius: t.radius.md,
    backgroundColor: t.colors.surfaceMuted
  },
  // flex: 1 → the input takes all the room between the two icons
  input: { ...t.type.body, flex: 1, color: t.colors.text, paddingVertical: t.spacing.sm }
}))

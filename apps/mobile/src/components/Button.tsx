import { ActivityIndicator, Pressable, StyleSheet, Text } from 'react-native'
import { colors } from '@/theme'

type Props = {
  title: string
  onPress: () => void
  // Shows a spinner and blocks taps, so a slow request can't be sent twice
  loading?: boolean
  disabled?: boolean
}

export function Button({ title, onPress, loading = false, disabled = false }: Props) {
  const off = loading || disabled

  return (
    <Pressable style={[styles.button, off && styles.off]} onPress={onPress} disabled={off}>
      {loading ? <ActivityIndicator color="white" /> : <Text style={styles.text}>{title}</Text>}
    </Pressable>
  )
}

const styles = StyleSheet.create({
  button: {
    backgroundColor: colors.primary,
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 8
  },
  off: { opacity: 0.6 },
  text: { color: 'white', fontWeight: '600', fontSize: 16 }
})

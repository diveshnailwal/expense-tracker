import type { ReactNode } from 'react'
import { View, type StyleProp, type ViewStyle } from 'react-native'
import { makeStyles } from '@/theme'

type Props = {
  children: ReactNode
  // Lists with dividers want edge-to-edge rows, so padding can be turned off
  padded?: boolean
  style?: StyleProp<ViewStyle>
}

export function Card({ children, padded = true, style }: Props) {
  const styles = useStyles()
  return <View style={[styles.card, padded && styles.padded, style]}>{children}</View>
}

const useStyles = makeStyles((t) => ({
  card: {
    backgroundColor: t.colors.surface,
    borderRadius: t.radius.lg,
    ...t.shadow.card
  },
  padded: { padding: t.spacing.lg }
}))

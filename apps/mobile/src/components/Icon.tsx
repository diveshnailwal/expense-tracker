import { SymbolView } from 'expo-symbols'
import type { ColorValue } from 'react-native'
import { useTheme } from '@/theme'
import type { IconName } from '@/theme/icons'

type Props = {
  name: IconName
  size?: number
  // Defaults to the theme's text color, so icons flip with light/dark automatically
  color?: ColorValue
}

export function Icon({ name, size = 20, color }: Props) {
  const t = useTheme()
  return <SymbolView name={name} size={size} tintColor={color ?? t.colors.text} />
}

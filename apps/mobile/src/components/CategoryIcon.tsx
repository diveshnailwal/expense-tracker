import { Text, View } from 'react-native'
import { makeStyles, useTheme, withAlpha } from '@/theme'
import { categoryIcon } from '@/theme/icons'
import { Icon } from './Icon'

type Props = {
  category: { name: string; icon: string | null; color: string | null }
  size?: number
}

const HEX6 = /^#[0-9a-f]{6}$/i

export function CategoryIcon({ category, size = 40 }: Props) {
  const t = useTheme()
  const styles = useStyles()

  // The color comes from the DB, so don't trust its format; fall back to a neutral gray
  const color = category.color && HEX6.test(category.color) ? category.color : t.colors.textMuted
  // A soft tint of the category color: stronger in dark mode, or it disappears on black
  const tint = withAlpha(color, t.scheme === 'dark' ? 0.22 : 0.14)
  const icon = categoryIcon(category.icon)

  return (
    <View
      style={[
        styles.box,
        { width: size, height: size, borderRadius: size * 0.3, backgroundColor: tint }
      ]}
    >
      {icon ? (
        <Icon name={icon} size={size * 0.5} color={color} />
      ) : (
        <Text style={[styles.letter, { color, fontSize: size * 0.42 }]}>
          {category.name.charAt(0).toUpperCase()}
        </Text>
      )}
    </View>
  )
}

const useStyles = makeStyles(() => ({
  box: { alignItems: 'center', justifyContent: 'center' },
  letter: { fontWeight: '700' }
}))

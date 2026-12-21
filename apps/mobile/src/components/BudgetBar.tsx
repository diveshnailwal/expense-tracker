import type { BudgetWithProgress } from '@expense/api-client'
import { formatMoney } from '@expense/shared'
import { StyleSheet, Text, View } from 'react-native'
import { colors } from '@/theme'

type Props = { budget: BudgetWithProgress }

export function BudgetBar({ budget }: Props) {
  const { category, spent, amount, remaining } = budget

  // Number() is fine here: it's only a ratio for the bar width, never shown as money
  const used = Number(spent) / Number(amount)
  const barColor = used >= 1 ? colors.expense : used >= 0.8 ? colors.warning : colors.income

  // remaining is a string like "-500" when over budget → drop the "-" for the text
  const over = remaining.startsWith('-')

  return (
    <View style={styles.wrap}>
      <View style={styles.top}>
        <Text style={styles.name}>{category.name}</Text>
        <Text style={styles.numbers}>
          {formatMoney(spent)} / {formatMoney(amount)}
        </Text>
      </View>

      <View style={styles.track}>
        <View
          style={[styles.fill, { width: `${Math.min(used, 1) * 100}%`, backgroundColor: barColor }]}
        />
      </View>

      <Text style={[styles.left, over && { color: colors.expense }]}>
        {over ? `Over by ${formatMoney(remaining.slice(1))}` : `${formatMoney(remaining)} left`}
      </Text>
    </View>
  )
}

const styles = StyleSheet.create({
  wrap: { paddingVertical: 8 },
  top: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 },
  name: { color: colors.text, fontWeight: '500' },
  numbers: { color: colors.muted, fontSize: 12 },
  track: { height: 8, borderRadius: 4, backgroundColor: colors.border, overflow: 'hidden' },
  fill: { height: '100%', borderRadius: 4 },
  left: { color: colors.muted, fontSize: 12, marginTop: 4 }
})

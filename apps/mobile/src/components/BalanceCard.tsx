import type { Summary } from '@expense/api-client'
import { formatMoney, formatMonth, currentMonth } from '@expense/shared'
import { StyleSheet, Text, View } from 'react-native'
import { colors } from '@/theme'

type Props = { summary: Summary }

// Total balance on top, this month's income / expense / savings below
export function BalanceCard({ summary }: Props) {
  const { month, year } = currentMonth()
  const { income, expense, savings } = summary.currentMonth

  return (
    <View style={styles.card}>
      <Text style={styles.label}>Total balance</Text>
      <Text style={styles.balance}>{formatMoney(summary.totalBalance)}</Text>

      <Text style={styles.month}>{formatMonth(month, year)}</Text>
      <View style={styles.row}>
        <Stat label="Income" value={income} color={colors.income} />
        <Stat label="Expense" value={expense} color={colors.expense} />
        <Stat label="Savings" value={savings} color={colors.text} />
      </View>
    </View>
  )
}

function Stat({ label, value, color }: { label: string; value: string; color: string }) {
  return (
    <View style={styles.stat}>
      <Text style={styles.label}>{label}</Text>
      <Text style={[styles.statValue, { color }]} numberOfLines={1} adjustsFontSizeToFit>
        {formatMoney(value)}
      </Text>
    </View>
  )
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.card,
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    borderColor: colors.border
  },
  label: { color: colors.muted, fontSize: 13 },
  balance: { color: colors.text, fontSize: 32, fontWeight: '700', marginTop: 4 },
  month: { color: colors.muted, fontSize: 13, marginTop: 20, marginBottom: 8 },
  row: { flexDirection: 'row', gap: 12 },
  stat: { flex: 1 },
  statValue: { fontSize: 16, fontWeight: '600', marginTop: 2 }
})

import type { Summary } from '@expense/api-client'
import { currentMonth, formatMoney, formatMonth } from '@expense/shared'
import { Text, View } from 'react-native'
import { makeStyles, useTheme } from '@/theme'
import { icons, type IconName } from '@/theme/icons'
import { Icon } from './Icon'

type Props = { summary: Summary }

// The hero of Home: total balance on a primary-colored card, this month's in/out as chips
export function BalanceCard({ summary }: Props) {
  const styles = useStyles()
  const { month, year } = currentMonth()
  const { income, expense, savings } = summary.currentMonth

  // savings is a string like "-1200.00" when more went out than came in
  const overspent = savings.startsWith('-')
  const note = overspent
    ? `Overspent by ${formatMoney(savings.slice(1))}`
    : `You saved ${formatMoney(savings)}`

  return (
    <View style={styles.card}>
      <Text style={styles.label}>Total balance</Text>
      <Text style={styles.balance} numberOfLines={1} adjustsFontSizeToFit>
        {formatMoney(summary.totalBalance)}
      </Text>

      <View style={styles.chips}>
        <Chip icon={icons.income} label="Income" value={income} />
        <Chip icon={icons.expense} label="Spent" value={expense} />
      </View>

      <Text style={styles.note}>
        {formatMonth(month, year)} · {note}
      </Text>
    </View>
  )
}

function Chip({ icon, label, value }: { icon: IconName; label: string; value: string }) {
  const t = useTheme()
  const styles = useStyles()

  return (
    <View style={styles.chip}>
      <View style={styles.chipIcon}>
        <Icon name={icon} size={14} color={t.colors.onPrimary} />
      </View>
      <View style={styles.chipText}>
        <Text style={styles.chipLabel}>{label}</Text>
        <Text style={styles.chipValue} numberOfLines={1} adjustsFontSizeToFit>
          {formatMoney(value)}
        </Text>
      </View>
    </View>
  )
}

// Everything on the card is full white (onPrimary). Lighter "muted" white fails contrast
// on the indigo, so hierarchy comes from size and weight instead of opacity.
const useStyles = makeStyles((t) => ({
  card: {
    backgroundColor: t.colors.primary,
    borderRadius: t.radius.xl,
    padding: t.spacing.xl,
    gap: t.spacing.sm
  },
  label: { ...t.type.label, color: t.colors.onPrimary },
  balance: { ...t.type.largeTitle, ...t.type.amount, color: t.colors.onPrimary },
  chips: { flexDirection: 'row', gap: t.spacing.md, marginTop: t.spacing.md },
  chip: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.spacing.sm,
    padding: t.spacing.md,
    borderRadius: t.radius.md,
    backgroundColor: t.colors.onPrimarySoft
  },
  chipIcon: {
    width: 28,
    height: 28,
    borderRadius: t.radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: t.colors.onPrimarySoft
  },
  chipText: { flex: 1 },
  chipLabel: { ...t.type.caption, color: t.colors.onPrimary },
  chipValue: { ...t.type.headline, ...t.type.amount, color: t.colors.onPrimary },
  note: { ...t.type.caption, color: t.colors.onPrimary, marginTop: t.spacing.xs }
}))

import type { BudgetWithProgress } from '@expense/api-client'
import { formatMoney } from '@expense/shared'
import { Text, View } from 'react-native'
import { makeStyles, useTheme } from '@/theme'
import { CategoryIcon } from './CategoryIcon'

type Props = { budget: BudgetWithProgress }

export function BudgetBar({ budget }: Props) {
  const t = useTheme()
  const styles = useStyles()
  const { category, spent, amount, remaining } = budget

  // Number() is fine here: it's only a ratio for the bar width, never shown as money.
  // A 0 budget would divide by zero, so treat it as "nothing used".
  const total = Number(amount)
  const used = total > 0 ? Number(spent) / total : 0
  const percent = Math.round(used * 100)
  // green < 80% ≤ amber < 100% ≤ red
  const statusColor =
    used >= 1 ? t.colors.expense : used >= 0.8 ? t.colors.warning : t.colors.income

  // remaining is a string like "-500" when over budget → drop the "-" for the text
  const over = remaining.startsWith('-')

  return (
    <View style={styles.wrap}>
      <View style={styles.top}>
        <CategoryIcon category={category} size={32} />
        <Text style={styles.name} numberOfLines={1}>
          {category.name}
        </Text>
        <Text style={[styles.percent, { color: statusColor }]}>{percent}%</Text>
      </View>

      <View style={styles.track}>
        <View
          style={[
            styles.fill,
            { width: `${Math.min(used, 1) * 100}%`, backgroundColor: statusColor }
          ]}
        />
      </View>

      <View style={styles.bottom}>
        <Text style={styles.caption}>
          {formatMoney(spent)} of {formatMoney(amount)}
        </Text>
        <Text style={[styles.caption, over && { color: t.colors.expense }]}>
          {over ? `Over by ${formatMoney(remaining.slice(1))}` : `${formatMoney(remaining)} left`}
        </Text>
      </View>
    </View>
  )
}

const useStyles = makeStyles((t) => ({
  wrap: { gap: t.spacing.sm, paddingVertical: t.spacing.md },
  top: { flexDirection: 'row', alignItems: 'center', gap: t.spacing.md },
  name: { ...t.type.body, fontWeight: '600', color: t.colors.text, flex: 1 },
  percent: { ...t.type.label, ...t.type.amount, fontWeight: '600' },
  track: {
    height: t.spacing.sm,
    borderRadius: t.radius.pill,
    backgroundColor: t.colors.surfaceMuted,
    overflow: 'hidden'
  },
  fill: { height: '100%', borderRadius: t.radius.pill },
  bottom: { flexDirection: 'row', justifyContent: 'space-between' },
  caption: { ...t.type.caption, ...t.type.amount, color: t.colors.textMuted }
}))

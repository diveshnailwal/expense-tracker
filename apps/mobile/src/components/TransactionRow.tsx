import type { Transaction } from '@expense/api-client'
import { formatMoney, formatShortDate } from '@expense/shared'
import { Text, View } from 'react-native'
import { makeStyles, useTheme, type Palette } from '@/theme'
import { CategoryIcon } from './CategoryIcon'

// Only the fields the row shows, so both a full Transaction and a summary item fit
type Props = {
  transaction: Pick<
    Transaction,
    'type' | 'amount' | 'merchant' | 'note' | 'date' | 'category' | 'account'
  >
  // The transactions list shows the date in a day heading above, so it hides it here
  showDate?: boolean
  // Saved on this phone, not on the server yet (queued offline / being sent)
  pending?: boolean
}

const SIGN = { income: '+', expense: '-', transfer: '' } as const
// Only income gets a color. A list where every expense is red feels like an alarm;
// the minus sign already says "money out".
const AMOUNT_COLOR: Record<Transaction['type'], keyof Palette> = {
  income: 'income',
  expense: 'text',
  transfer: 'textMuted'
}

export function TransactionRow({ transaction: tx, showDate = true, pending = false }: Props) {
  const t = useTheme()
  const styles = useStyles()
  // Merchant ("Swiggy") says the most, then the note, then just the category
  const title = tx.merchant ?? tx.note ?? tx.category.name

  return (
    <View style={styles.row}>
      <CategoryIcon category={tx.category} />

      <View style={styles.middle}>
        <Text style={styles.title} numberOfLines={1}>
          {title}
        </Text>
        <Text style={styles.subtitle} numberOfLines={1}>
          {tx.category.name} · {tx.account.name}
          {pending ? (
            <Text style={styles.pending}> · Not synced yet</Text>
          ) : (
            showDate && ` · ${formatShortDate(tx.date)}`
          )}
        </Text>
      </View>

      <Text style={[styles.amount, { color: t.colors[AMOUNT_COLOR[tx.type]] }]}>
        {SIGN[tx.type]}
        {formatMoney(tx.amount)}
      </Text>
    </View>
  )
}

const useStyles = makeStyles((t) => ({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.spacing.md,
    paddingVertical: t.spacing.md
  },
  middle: { flex: 1, gap: t.spacing.xs },
  title: { ...t.type.body, fontWeight: '600', color: t.colors.text },
  subtitle: { ...t.type.caption, color: t.colors.textMuted },
  // warning is a text color on surface (cards), contrast checked in tokens.ts
  pending: { color: t.colors.warning, fontWeight: '600' },
  amount: { ...t.type.body, ...t.type.amount, fontWeight: '600' }
}))

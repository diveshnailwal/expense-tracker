import type { Transaction } from '@expense/api-client'
import { formatMoney, formatShortDate } from '@expense/shared'
import { StyleSheet, Text, View } from 'react-native'
import { colors } from '@/theme'

// Only the fields the row shows, so both a full Transaction and a summary item fit
type Props = {
  transaction: Pick<
    Transaction,
    'type' | 'amount' | 'merchant' | 'note' | 'date' | 'category' | 'account'
  >
}

const SIGN = { income: '+', expense: '-', transfer: '' } as const
const COLOR = { income: colors.income, expense: colors.expense, transfer: colors.text } as const

export function TransactionRow({ transaction: t }: Props) {
  // Merchant ("Swiggy") says the most, then the note, then just the category
  const title = t.merchant ?? t.note ?? t.category.name

  return (
    <View style={styles.row}>
      {/* Category icons come later; for now the first letter on the category color */}
      <View style={[styles.avatar, { backgroundColor: t.category.color ?? colors.muted }]}>
        <Text style={styles.avatarText}>{t.category.name.charAt(0)}</Text>
      </View>

      <View style={styles.middle}>
        <Text style={styles.title} numberOfLines={1}>
          {title}
        </Text>
        <Text style={styles.subtitle} numberOfLines={1}>
          {t.category.name} · {t.account.name} · {formatShortDate(t.date)}
        </Text>
      </View>

      <Text style={[styles.amount, { color: COLOR[t.type] }]}>
        {SIGN[t.type]}
        {formatMoney(t.amount)}
      </Text>
    </View>
  )
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 10 },
  avatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center'
  },
  avatarText: { color: 'white', fontWeight: '700' },
  middle: { flex: 1 },
  title: { color: colors.text, fontSize: 15, fontWeight: '500' },
  subtitle: { color: colors.muted, fontSize: 12, marginTop: 2 },
  amount: { fontSize: 15, fontWeight: '600' }
})

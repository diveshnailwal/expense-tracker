import type { Account } from '@expense/api-client'
import { formatMoney } from '@expense/shared'
import { Text, View } from 'react-native'
import { makeStyles, useTheme, withAlpha } from '@/theme'
import { accountIcons } from '@/theme/icons'
import { Icon } from './Icon'

const ICON_SIZE = 40

const TYPE_LABEL: Record<Account['type'], string> = {
  cash: 'Cash',
  bank: 'Bank account',
  credit_card: 'Credit card',
  wallet: 'Wallet'
}

// Icon by type · name + type · balance
export function AccountRow({ account }: { account: Account }) {
  const t = useTheme()
  const styles = useStyles()
  // A negative balance (credit card bill, overspent cash) gets the expense color
  const negative = account.balance.startsWith('-')

  return (
    <View style={styles.row}>
      <View
        style={[
          styles.icon,
          { backgroundColor: withAlpha(t.colors.primary, t.scheme === 'dark' ? 0.25 : 0.14) }
        ]}
      >
        <Icon name={accountIcons[account.type]} size={20} color={t.colors.primaryText} />
      </View>

      <View style={styles.middle}>
        <Text style={styles.name} numberOfLines={1}>
          {account.name}
        </Text>
        <Text style={styles.type}>{TYPE_LABEL[account.type]}</Text>
      </View>

      <Text style={[styles.balance, negative && { color: t.colors.expense }]}>
        {formatMoney(account.balance)}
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
  // Same size and shape as CategoryIcon, so rows line up across screens
  icon: {
    width: ICON_SIZE,
    height: ICON_SIZE,
    borderRadius: ICON_SIZE * 0.3,
    alignItems: 'center',
    justifyContent: 'center'
  },
  middle: { flex: 1, gap: t.spacing.xs },
  name: { ...t.type.body, fontWeight: '600', color: t.colors.text },
  type: { ...t.type.caption, color: t.colors.textMuted },
  balance: { ...t.type.body, ...t.type.amount, fontWeight: '600', color: t.colors.text }
}))

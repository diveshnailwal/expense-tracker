import { formatMoney } from '@expense/shared'
import { useRouter } from 'expo-router'
import { Fragment, useState } from 'react'
import { Pressable, RefreshControl, ScrollView, Text, View } from 'react-native'
import { AccountRow } from '@/components/AccountRow'
import { Button } from '@/components/Button'
import { Card } from '@/components/Card'
import { EmptyState } from '@/components/EmptyState'
import { OfflineBanner } from '@/components/OfflineBanner'
import { ErrorView, LoadingView } from '@/components/StatusViews'
import { useAccounts, useSummary } from '@/lib/queries'
import { makeStyles, useTheme } from '@/theme'
import { accountIcons } from '@/theme/icons'

export default function AccountsScreen() {
  const t = useTheme()
  const styles = useStyles()
  const router = useRouter()
  const accounts = useAccounts()
  // Total comes from the server (we never add money strings up in JS). Usually cached from Home
  const summary = useSummary()

  const [refreshing, setRefreshing] = useState(false)
  const onRefresh = async () => {
    setRefreshing(true)
    await Promise.all([accounts.refetch(), summary.refetch()])
    setRefreshing(false)
  }

  if (accounts.isPending) return <LoadingView />
  if (!accounts.data) {
    return <ErrorView error={accounts.error} onRetry={() => void accounts.refetch()} />
  }

  return (
    <ScrollView
      contentContainerStyle={styles.content}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={() => void onRefresh()}
          tintColor={t.colors.primary}
          colors={[t.colors.primary]}
          progressBackgroundColor={t.colors.surface}
        />
      }
    >
      <OfflineBanner />

      {summary.data && (
        <View style={styles.total}>
          <Text style={styles.totalLabel}>Total balance</Text>
          <Text
            style={[
              styles.totalAmount,
              summary.data.totalBalance.startsWith('-') && { color: t.colors.expense }
            ]}
            numberOfLines={1}
            adjustsFontSizeToFit
          >
            {formatMoney(summary.data.totalBalance)}
          </Text>
        </View>
      )}

      <Card padded={false} style={styles.card}>
        {accounts.data.length === 0 ? (
          <EmptyState icon={accountIcons.bank} text="No accounts yet" />
        ) : (
          accounts.data.map((account, i) => (
            <Fragment key={account.id}>
              {i > 0 && <View style={styles.divider} />}
              <Pressable
                onPress={() =>
                  router.push({ pathname: '/account/[id]', params: { id: account.id } })
                }
                accessibilityRole="button"
                accessibilityHint="Opens the account to rename or archive"
                style={({ pressed }) => pressed && styles.pressed}
              >
                <AccountRow account={account} />
              </Pressable>
            </Fragment>
          ))
        )}
      </Card>

      {/* The header has a "+" too; this one is easier to find, and to reach */}
      <Button title="Add account" variant="secondary" onPress={() => router.push('/account/new')} />
    </ScrollView>
  )
}

const useStyles = makeStyles((t) => ({
  content: { padding: t.spacing.lg, gap: t.spacing.xl },
  total: { alignItems: 'center', gap: t.spacing.xs, paddingTop: t.spacing.sm },
  totalLabel: { ...t.type.label, color: t.colors.textMuted },
  totalAmount: { ...t.type.largeTitle, ...t.type.amount, color: t.colors.text },
  // Rows bring their own vertical padding, so the card only pads the sides
  card: { paddingHorizontal: t.spacing.lg, paddingVertical: t.spacing.xs },
  divider: { height: 1, backgroundColor: t.colors.border },
  pressed: { opacity: 0.6 }
}))

import { toApiError } from '@expense/api-client'
import { currentMonth } from '@expense/shared'
import { useState } from 'react'
import {
  ActivityIndicator,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View
} from 'react-native'
import { BalanceCard } from '@/components/BalanceCard'
import { BudgetBar } from '@/components/BudgetBar'
import { TransactionRow } from '@/components/TransactionRow'
import { useAuthStore } from '@/lib/auth-store'
import { useBudgets, useSummary } from '@/lib/queries'
import { logout } from '@/lib/session'
import { colors } from '@/theme'

export default function HomeScreen() {
  const user = useAuthStore((s) => s.user)
  const summary = useSummary()
  const budgets = useBudgets(currentMonth())

  // Own flag, not isRefetching: the spinner should show only when the user pulls,
  // not every time React Query refetches in the background (e.g. app comes to foreground)
  const [refreshing, setRefreshing] = useState(false)
  const onRefresh = async () => {
    setRefreshing(true)
    await Promise.all([summary.refetch(), budgets.refetch()])
    setRefreshing(false)
  }

  // First load: nothing to show yet
  if (summary.isPending) {
    return (
      <View style={styles.center}>
        <ActivityIndicator />
      </View>
    )
  }

  // First load failed (offline / server down) and there's no cached data.
  // Not `isError`: a failed background refetch is also an error, but the old data is still there.
  if (!summary.data) {
    return (
      <View style={styles.center}>
        <Text style={styles.error}>{toApiError(summary.error).message}</Text>
        <Pressable style={styles.retry} onPress={() => void summary.refetch()}>
          <Text style={styles.retryText}>Try again</Text>
        </Pressable>
      </View>
    )
  }

  const { recentTransactions } = summary.data

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.content}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => void onRefresh()} />}
    >
      <Text style={styles.greeting}>Hi {user?.name ?? 'there'} 👋</Text>

      {/* Refresh failed but we still have data from before → show it, with a hint */}
      {summary.isError && <Text style={styles.stale}>Couldn't refresh. Showing saved data.</Text>}

      <BalanceCard summary={summary.data} />

      <Text style={styles.heading}>Budgets</Text>
      <View style={styles.section}>
        {budgets.isPending ? (
          <ActivityIndicator />
        ) : budgets.isError ? (
          <Text style={styles.error}>{toApiError(budgets.error).message}</Text>
        ) : budgets.data.length === 0 ? (
          <Text style={styles.empty}>No budgets for this month</Text>
        ) : (
          budgets.data.map((b) => <BudgetBar key={b.id} budget={b} />)
        )}
      </View>

      <Text style={styles.heading}>Recent transactions</Text>
      <View style={styles.section}>
        {recentTransactions.length === 0 ? (
          <Text style={styles.empty}>No transactions yet</Text>
        ) : (
          recentTransactions.map((t) => <TransactionRow key={t.id} transaction={t} />)
        )}
      </View>

      {/* Temporary: moves to a Settings screen later */}
      <Pressable onPress={() => void logout()}>
        <Text style={styles.logout}>Log out</Text>
      </Pressable>
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { padding: 16, paddingBottom: 40, gap: 12 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12, padding: 24 },
  greeting: { fontSize: 22, fontWeight: '700', color: colors.text },
  heading: { fontSize: 16, fontWeight: '600', color: colors.text, marginTop: 8 },
  section: {
    backgroundColor: colors.card,
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: colors.border
  },
  stale: { color: colors.warning, fontSize: 13 },
  empty: { color: colors.muted, paddingVertical: 12, textAlign: 'center' },
  error: { color: colors.expense, textAlign: 'center' },
  retry: {
    backgroundColor: colors.primary,
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8
  },
  retryText: { color: 'white', fontWeight: '600' },
  logout: { color: colors.expense, textAlign: 'center', marginTop: 16, fontWeight: '600' }
})

import { toApiError } from '@expense/api-client'
import { currentMonth } from '@expense/shared'
import { Link, useRouter } from 'expo-router'
import { Fragment, useState, type ReactNode } from 'react'
import { ActivityIndicator, Pressable, RefreshControl, ScrollView, Text, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { BalanceCard } from '@/components/BalanceCard'
import { BudgetBar } from '@/components/BudgetBar'
import { Button } from '@/components/Button'
import { Card } from '@/components/Card'
import { EmptyState } from '@/components/EmptyState'
import { Fab, FAB_SIZE } from '@/components/Fab'
import { Icon } from '@/components/Icon'
import { OfflineBanner } from '@/components/OfflineBanner'
import { LoadingView } from '@/components/StatusViews'
import { TransactionRow } from '@/components/TransactionRow'
import { useAuthStore } from '@/lib/auth-store'
import { useIsOnline } from '@/lib/network'
import { useBudgets, useSummary } from '@/lib/queries'
import { makeStyles, useTheme, withAlpha } from '@/theme'
import { icons, type IconName } from '@/theme/icons'

export default function HomeScreen() {
  const t = useTheme()
  const styles = useStyles()
  const router = useRouter()
  const user = useAuthStore((s) => s.user)
  const summary = useSummary()
  const budgets = useBudgets(currentMonth())
  const online = useIsOnline()

  // Own flag, not isRefetching: the spinner should show only when the user pulls,
  // not every time React Query refetches in the background (e.g. app comes to foreground)
  const [refreshing, setRefreshing] = useState(false)
  const onRefresh = async () => {
    setRefreshing(true)
    await Promise.all([summary.refetch(), budgets.refetch()])
    setRefreshing(false)
  }

  // First load: nothing to show yet (offline: LoadingView says so instead of spinning)
  if (summary.isPending) return <LoadingView />

  // First load failed (offline / server down) and there's no cached data.
  // Not `isError`: a failed background refetch is also an error, but the old data is still there.
  if (!summary.data) {
    return (
      <View style={styles.center}>
        <Text style={styles.errorTitle}>Couldn't load your data</Text>
        <Text style={styles.errorText}>{toApiError(summary.error).message}</Text>
        <Button title="Try again" variant="secondary" onPress={() => void summary.refetch()} />
      </View>
    )
  }

  const { recentTransactions } = summary.data

  return (
    // Home hides the navigation header, so it keeps clear of the notch / status bar itself
    <SafeAreaView style={styles.screen} edges={['top']}>
      <ScrollView
        contentContainerStyle={styles.content}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => void onRefresh()}
            tintColor={t.colors.primary} // iOS
            colors={[t.colors.primary]} // Android
            progressBackgroundColor={t.colors.surface} // Android
          />
        }
      >
        <View style={styles.header}>
          <View style={styles.headerText}>
            <Text style={styles.greeting}>{greeting()}</Text>
            <Text style={styles.name} numberOfLines={1}>
              {user?.name ?? 'there'}
            </Text>
          </View>
          <Pressable
            onPress={() => router.push('/settings')}
            accessibilityRole="button"
            accessibilityLabel="Settings"
            style={({ pressed }) => [
              styles.avatar,
              { backgroundColor: withAlpha(t.colors.primary, t.scheme === 'dark' ? 0.25 : 0.14) },
              pressed && styles.pressed
            ]}
          >
            <Text style={styles.avatarText}>{user?.name.charAt(0).toUpperCase() ?? '?'}</Text>
          </Pressable>
        </View>

        <OfflineBanner />

        {/* Refresh failed but we still have data from before → show it, with a hint */}
        {summary.isError && <Text style={styles.stale}>Couldn't refresh. Showing saved data.</Text>}

        <BalanceCard summary={summary.data} />

        <Section title="Budgets" icon={icons.budget}>
          {budgets.isPending ? (
            online ? (
              <ActivityIndicator color={t.colors.primary} style={styles.loading} />
            ) : (
              <Text style={styles.errorText}>Budgets load when you're back online</Text>
            )
          ) : !budgets.data ? (
            // Only when nothing is cached: a failed refetch keeps showing the saved budgets
            <Text style={styles.errorText}>{toApiError(budgets.error).message}</Text>
          ) : budgets.data.length === 0 ? (
            <EmptyState icon={icons.budget} text="No budgets for this month" />
          ) : (
            budgets.data.map((b, i) => (
              // Fragment carries the key, so the divider and the row move together
              <Fragment key={b.id}>
                {i > 0 && <View style={styles.divider} />}
                <BudgetBar budget={b} />
              </Fragment>
            ))
          )}
        </Section>

        <Section
          title="Recent transactions"
          icon={icons.receipt}
          action={
            // asChild: Link gives its navigation to the Pressable (bigger tap area via hitSlop)
            <Link href="/transactions" asChild>
              <Pressable hitSlop={t.spacing.md} accessibilityRole="link">
                <Text style={styles.sectionAction}>See all</Text>
              </Pressable>
            </Link>
          }
        >
          {recentTransactions.length === 0 ? (
            <EmptyState icon={icons.receipt} text="No transactions yet" />
          ) : (
            recentTransactions.map((tx, i) => (
              <Fragment key={tx.id}>
                {i > 0 && <View style={styles.divider} />}
                <Pressable
                  onPress={() =>
                    router.push({ pathname: '/transaction/[id]', params: { id: tx.id } })
                  }
                  // Negative id = the optimistic row of an expense still saving: nothing to open yet
                  disabled={tx.id < 0}
                  accessibilityRole="button"
                  accessibilityHint="Opens the transaction to edit"
                  style={({ pressed }) => pressed && styles.pressed}
                >
                  <TransactionRow transaction={tx} pending={tx.id < 0} />
                </Pressable>
              </Fragment>
            ))
          )}
        </Section>
      </ScrollView>

      <Fab icon={icons.add} label="Add expense" onPress={() => router.push('/add')} />
    </SafeAreaView>
  )
}

function greeting() {
  const hour = new Date().getHours()
  if (hour < 12) return 'Good morning'
  if (hour < 17) return 'Good afternoon'
  return 'Good evening'
}

function Section({
  title,
  icon,
  action,
  children
}: {
  title: string
  icon: IconName
  action?: ReactNode // e.g. a "See all" link on the right
  children: ReactNode
}) {
  const t = useTheme()
  const styles = useStyles()

  return (
    <View style={styles.section}>
      <View style={styles.sectionHeader}>
        <Icon name={icon} size={18} color={t.colors.textMuted} />
        <Text style={styles.sectionTitle}>{title}</Text>
        {action}
      </View>
      {/* Rows bring their own vertical padding, so the card only pads the sides */}
      <Card padded={false} style={styles.sectionCard}>
        {children}
      </Card>
    </View>
  )
}

const useStyles = makeStyles((t) => ({
  screen: { flex: 1, backgroundColor: t.colors.background },
  // Extra bottom room so the FAB never covers the last transaction
  content: { padding: t.spacing.lg, paddingBottom: FAB_SIZE + t.spacing.xxl, gap: t.spacing.xl },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: t.spacing.md,
    padding: t.spacing.xl,
    backgroundColor: t.colors.background
  },

  header: { flexDirection: 'row', alignItems: 'center', gap: t.spacing.md },
  headerText: { flex: 1 },
  greeting: { ...t.type.label, color: t.colors.textMuted },
  name: { ...t.type.title, color: t.colors.text },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: t.radius.pill,
    alignItems: 'center',
    justifyContent: 'center'
  },
  avatarText: { ...t.type.headline, color: t.colors.primaryText },
  pressed: { opacity: 0.7 },

  stale: { ...t.type.caption, color: t.colors.warning },

  section: { gap: t.spacing.md },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', gap: t.spacing.sm },
  // flex: 1 pushes the action to the right edge
  sectionTitle: { ...t.type.headline, color: t.colors.text, flex: 1 },
  sectionAction: { ...t.type.label, color: t.colors.primaryText },
  sectionCard: { paddingHorizontal: t.spacing.lg, paddingVertical: t.spacing.xs },
  divider: { height: 1, backgroundColor: t.colors.border },
  loading: { paddingVertical: t.spacing.xl },

  errorTitle: { ...t.type.headline, color: t.colors.text },
  errorText: {
    ...t.type.body,
    color: t.colors.textMuted,
    textAlign: 'center',
    paddingVertical: t.spacing.md
  }
}))

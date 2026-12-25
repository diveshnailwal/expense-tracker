import { currentMonth, formatMonth } from '@expense/shared'
import { Fragment, useState } from 'react'
import { RefreshControl, ScrollView, Text, View } from 'react-native'
import { BudgetBar } from '@/components/BudgetBar'
import { Card } from '@/components/Card'
import { EmptyState } from '@/components/EmptyState'
import { ErrorView, LoadingView } from '@/components/StatusViews'
import { useBudgets } from '@/lib/queries'
import { makeStyles, useTheme } from '@/theme'
import { icons } from '@/theme/icons'

// This month's budgets. Adding/editing and other months come next (Step 8.3)
export default function BudgetsScreen() {
  const t = useTheme()
  const styles = useStyles()
  const period = currentMonth()
  // Same cache key as Home's budgets section → opens instantly, one request for both
  const budgets = useBudgets(period)

  const [refreshing, setRefreshing] = useState(false)
  const onRefresh = async () => {
    setRefreshing(true)
    await budgets.refetch()
    setRefreshing(false)
  }

  if (budgets.isPending) return <LoadingView />
  if (!budgets.data) {
    return <ErrorView error={budgets.error} onRetry={() => void budgets.refetch()} />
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
      <Text style={styles.month}>{formatMonth(period.month, period.year)}</Text>

      <Card padded={false} style={styles.card}>
        {budgets.data.length === 0 ? (
          <EmptyState icon={icons.budget} text="No budgets for this month" />
        ) : (
          budgets.data.map((budget, i) => (
            <Fragment key={budget.id}>
              {i > 0 && <View style={styles.divider} />}
              <BudgetBar budget={budget} />
            </Fragment>
          ))
        )}
      </Card>
    </ScrollView>
  )
}

const useStyles = makeStyles((t) => ({
  content: { padding: t.spacing.lg, gap: t.spacing.md },
  month: { ...t.type.headline, color: t.colors.text, paddingHorizontal: t.spacing.xs },
  card: { paddingHorizontal: t.spacing.lg, paddingVertical: t.spacing.xs },
  divider: { height: 1, backgroundColor: t.colors.border }
}))

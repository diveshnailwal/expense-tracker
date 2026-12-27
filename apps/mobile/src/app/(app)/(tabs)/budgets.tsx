import { currentMonth, formatMonth } from '@expense/shared'
import { useRouter } from 'expo-router'
import { Tabs } from 'expo-router/js-tabs'
import { Fragment, useState } from 'react'
import { Pressable, RefreshControl, ScrollView, Text, View } from 'react-native'
import { BudgetBar } from '@/components/BudgetBar'
import { Button } from '@/components/Button'
import { Card } from '@/components/Card'
import { EmptyState } from '@/components/EmptyState'
import { HeaderButton } from '@/components/HeaderButton'
import { MonthSwitcher } from '@/components/MonthSwitcher'
import { OfflineBanner } from '@/components/OfflineBanner'
import { ErrorView, LoadingView } from '@/components/StatusViews'
import type { Period } from '@/lib/period'
import { useBudgets } from '@/lib/queries'
import { makeStyles, useTheme } from '@/theme'
import { icons } from '@/theme/icons'

export default function BudgetsScreen() {
  const t = useTheme()
  const styles = useStyles()
  const router = useRouter()
  const thisMonth = currentMonth()
  const [period, setPeriod] = useState<Period>(thisMonth)
  const isThisMonth = period.month === thisMonth.month && period.year === thisMonth.year
  // Each month is its own cache entry; this month's is shared with Home
  const budgets = useBudgets(period)

  const [refreshing, setRefreshing] = useState(false)
  const onRefresh = async () => {
    setRefreshing(true)
    await budgets.refetch()
    setRefreshing(false)
  }

  // Add/edit screens get the month in the URL: the modal doesn't share this screen's state
  const addBudget = () => router.push({ pathname: '/budget/new', params: period })

  let body
  if (budgets.isPending) body = <LoadingView />
  else if (!budgets.data) {
    body = <ErrorView error={budgets.error} onRetry={() => void budgets.refetch()} />
  } else {
    body = (
      <>
        <Card padded={false} style={styles.card}>
          {budgets.data.length === 0 ? (
            <EmptyState
              icon={icons.budget}
              text={`No budgets for ${formatMonth(period.month, period.year)}`}
            />
          ) : (
            budgets.data.map((budget, i) => (
              <Fragment key={budget.id}>
                {i > 0 && <View style={styles.divider} />}
                <Pressable
                  onPress={() =>
                    router.push({
                      pathname: '/budget/[id]',
                      params: { id: budget.id, ...period }
                    })
                  }
                  accessibilityRole="button"
                  accessibilityHint="Opens the budget to change or delete it"
                  style={({ pressed }) => pressed && styles.pressed}
                >
                  <BudgetBar budget={budget} />
                </Pressable>
              </Fragment>
            ))
          )}
        </Card>
        <Button title="Add budget" variant="secondary" onPress={addBudget} />
      </>
    )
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
      {/* Sets this tab's header from inside the screen: the "+" needs the chosen month */}
      <Tabs.Screen
        options={{
          headerRight: () => (
            <HeaderButton title="Add budget" icon={icons.add} onPress={addBudget} />
          )
        }}
      />

      <OfflineBanner />

      <View style={styles.month}>
        <MonthSwitcher period={period} onChange={setPeriod} />
        {!isThisMonth && (
          <Pressable
            onPress={() => setPeriod(thisMonth)}
            accessibilityRole="button"
            hitSlop={t.spacing.sm}
            style={styles.backToNowButton}
          >
            <Text style={styles.backToNow}>Back to this month</Text>
          </Pressable>
        )}
      </View>

      {body}
    </ScrollView>
  )
}

const useStyles = makeStyles((t) => ({
  // flexGrow: the loading / error view can center itself in the space left
  content: { flexGrow: 1, padding: t.spacing.lg, gap: t.spacing.lg },
  month: { gap: t.spacing.sm },
  backToNowButton: { alignSelf: 'center' },
  backToNow: { ...t.type.label, color: t.colors.primaryText },
  card: { paddingHorizontal: t.spacing.lg, paddingVertical: t.spacing.xs },
  divider: { height: 1, backgroundColor: t.colors.border },
  pressed: { opacity: 0.6 }
}))

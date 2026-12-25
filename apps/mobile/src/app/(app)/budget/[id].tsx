import { zodResolver } from '@hookform/resolvers/zod'
import { toApiError, type BudgetWithProgress } from '@expense/api-client'
import { amountSchema, formatMonth } from '@expense/shared'
import { Stack, useLocalSearchParams, useRouter } from 'expo-router'
import { useForm } from 'react-hook-form'
import { Alert, ScrollView, Text, View } from 'react-native'
import { z } from 'zod'
import { BudgetBar } from '@/components/BudgetBar'
import { Button } from '@/components/Button'
import { Card } from '@/components/Card'
import { FormInput } from '@/components/FormInput'
import { HeaderButton } from '@/components/HeaderButton'
import { ErrorView, LoadingView } from '@/components/StatusViews'
import { applyApiErrors } from '@/lib/form-errors'
import { useDeleteBudget, useUpdateBudget } from '@/lib/mutations'
import { parsePeriod, type Period } from '@/lib/period'
import { useBudgets } from '@/lib/queries'
import { makeStyles } from '@/theme'

const formSchema = z.object({ amount: amountSchema })

export default function EditBudgetScreen() {
  const styles = useStyles()
  const router = useRouter()
  const params = useLocalSearchParams<{ id: string; month: string; year: string }>()
  const period = parsePeriod(params.month, params.year)

  return (
    <View style={styles.screen}>
      <Stack.Screen
        options={{
          headerLeft: () => <HeaderButton title="Cancel" onPress={() => router.dismiss()} />
        }}
      />
      {period ? <BudgetLoader id={Number(params.id)} period={period} /> : <NotFound />}
    </View>
  )
}

// Its own component, so the budgets query only runs once we know a valid month
function BudgetLoader({ id, period }: { id: number; period: Period }) {
  // No GET-one endpoint: the budget comes from that month's list (cached from the tab)
  const budgets = useBudgets(period)
  const budget = budgets.data?.find((b) => b.id === id)

  if (budgets.isPending) return <LoadingView />
  if (!budgets.data) {
    return <ErrorView error={budgets.error} onRetry={() => void budgets.refetch()} />
  }
  if (!budget) return <NotFound />
  // key: another budget gets a fresh form (defaultValues are read once)
  return <EditBudgetForm key={budget.id} budget={budget} period={period} />
}

// Deleted meanwhile, or a bad link
function NotFound() {
  const styles = useStyles()
  const router = useRouter()

  return (
    <View style={styles.center}>
      <Text style={styles.muted}>Budget not found</Text>
      <Button title="Close" variant="secondary" onPress={() => router.dismiss()} />
    </View>
  )
}

function EditBudgetForm({ budget, period }: { budget: BudgetWithProgress; period: Period }) {
  const styles = useStyles()
  const router = useRouter()

  const {
    control,
    handleSubmit,
    setError,
    getValues,
    formState: { errors, isDirty, isSubmitting }
  } = useForm({ resolver: zodResolver(formSchema), defaultValues: { amount: budget.amount } })

  const updateBudget = useUpdateBudget()
  const onSubmit = handleSubmit(async ({ amount }) => {
    try {
      await updateBudget.mutateAsync({ id: budget.id, input: { amount } })
      router.dismiss()
    } catch (err) {
      applyApiErrors(err, { setError, getValues })
    }
  })

  const deleteBudget = useDeleteBudget()
  const confirmDelete = () => {
    Alert.alert(
      `Delete the ${budget.category.name} budget?`,
      `Only the limit for ${formatMonth(period.month, period.year)} is removed. Your transactions stay.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            deleteBudget.mutateAsync(budget.id).then(
              () => router.dismiss(),
              (err: unknown) => Alert.alert("Couldn't delete", toApiError(err).message)
            )
          }
        }
      ]
    )
  }

  const busy = isSubmitting || deleteBudget.isPending

  return (
    <ScrollView
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="on-drag"
      automaticallyAdjustKeyboardInsets
    >
      <Stack.Screen
        options={{
          headerRight: () => (
            <HeaderButton
              title="Save"
              primary
              disabled={!isDirty || busy}
              loading={isSubmitting}
              onPress={() => void onSubmit()}
            />
          )
        }}
      />

      <View style={styles.field}>
        <Text style={styles.month}>{formatMonth(period.month, period.year)}</Text>
        <Card padded={false} style={styles.card}>
          <BudgetBar budget={budget} />
        </Card>
      </View>

      {errors.root && <Text style={styles.error}>{errors.root.message}</Text>}

      <FormInput
        control={control}
        name="amount"
        label="Monthly limit (₹)"
        keyboardType="decimal-pad"
      />

      <Button
        title="Delete budget"
        variant="danger"
        loading={deleteBudget.isPending}
        disabled={busy}
        onPress={confirmDelete}
      />
    </ScrollView>
  )
}

const useStyles = makeStyles((t) => ({
  screen: { flex: 1 },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: t.spacing.md,
    padding: t.spacing.xl
  },
  muted: { ...t.type.body, color: t.colors.textMuted },
  content: { gap: t.spacing.xl, padding: t.spacing.xl },
  field: { gap: t.spacing.sm },
  month: { ...t.type.headline, color: t.colors.text },
  card: { paddingHorizontal: t.spacing.lg },
  error: { ...t.type.label, color: t.colors.expense, textAlign: 'center' }
}))

import { zodResolver } from '@hookform/resolvers/zod'
import { toApiError } from '@expense/api-client'
import { amountSchema, formatMonth } from '@expense/shared'
import { Stack, useLocalSearchParams, useRouter } from 'expo-router'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { ActivityIndicator, Pressable, ScrollView, Text, View } from 'react-native'
import { z } from 'zod'
import { Button } from '@/components/Button'
import { CategoryPicker } from '@/components/CategoryPicker'
import { FormInput } from '@/components/FormInput'
import { HeaderButton } from '@/components/HeaderButton'
import { applyApiErrors } from '@/lib/form-errors'
import { useCreateBudget } from '@/lib/mutations'
import { parsePeriod, type Period } from '@/lib/period'
import { useBudgets, useCategories } from '@/lib/queries'
import { makeStyles, useTheme } from '@/theme'

const formSchema = z.object({ amount: amountSchema })

export default function NewBudgetScreen() {
  const styles = useStyles()
  const router = useRouter()
  const params = useLocalSearchParams<{ month: string; year: string }>()
  const period = parsePeriod(params.month, params.year)

  return (
    <View style={styles.screen}>
      <Stack.Screen
        options={{
          headerLeft: () => <HeaderButton title="Cancel" onPress={() => router.dismiss()} />
        }}
      />
      {period ? (
        <NewBudgetForm period={period} />
      ) : (
        <View style={styles.center}>
          <Text style={styles.muted}>No month was chosen</Text>
          <Button title="Close" variant="secondary" onPress={() => router.dismiss()} />
        </View>
      )}
    </View>
  )
}

function NewBudgetForm({ period }: { period: Period }) {
  const t = useTheme()
  const styles = useStyles()
  const router = useRouter()

  // Budgets track spending, so only expense categories
  const categories = useCategories({ type: 'expense' })
  // Cached from the Budgets tab: which categories already have a budget this month
  const budgets = useBudgets(period)
  const taken = new Set(budgets.data?.map((b) => b.categoryId))
  // One budget per category per month (the API answers 409 otherwise), so hide those
  const available = categories.data?.filter((c) => !taken.has(c.id))
  const [categoryId, setCategoryId] = useState<number | null>(null)

  const {
    control,
    handleSubmit,
    setError,
    getValues,
    formState: { errors, isSubmitting }
  } = useForm({ resolver: zodResolver(formSchema), defaultValues: { amount: '' } })

  const createBudget = useCreateBudget()
  const onSubmit = handleSubmit(async ({ amount }) => {
    if (categoryId === null) {
      setError('root', { message: 'Pick a category' })
      return
    }
    try {
      await createBudget.mutateAsync({ categoryId, amount, ...period })
      router.dismiss()
    } catch (err) {
      // 400 on amount → under the input; 409 "already exists" / offline → above the form
      applyApiErrors(err, { setError, getValues })
    }
  })

  let picker
  if (!available) {
    picker = categories.isPending ? (
      <ActivityIndicator color={t.colors.primary} />
    ) : (
      <Pressable onPress={() => void categories.refetch()} style={styles.padded}>
        <Text style={styles.error}>{toApiError(categories.error).message} · Tap to retry</Text>
      </Pressable>
    )
  } else if (available.length === 0) {
    picker = (
      <Text style={[styles.muted, styles.padded]}>
        Every category already has a budget this month.
      </Text>
    )
  } else {
    picker = (
      <CategoryPicker categories={available} selectedId={categoryId} onSelect={setCategoryId} />
    )
  }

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
              disabled={available?.length === 0}
              loading={isSubmitting}
              onPress={() => void onSubmit()}
            />
          )
        }}
      />

      <Text style={[styles.month, styles.padded]}>{formatMonth(period.month, period.year)}</Text>

      {errors.root && <Text style={[styles.error, styles.padded]}>{errors.root.message}</Text>}

      <View style={styles.field}>
        <Text style={[styles.label, styles.padded]}>Category</Text>
        {picker}
      </View>

      <View style={styles.padded}>
        <FormInput
          control={control}
          name="amount"
          label="Monthly limit (₹)"
          placeholder="e.g. 5000"
          keyboardType="decimal-pad"
        />
      </View>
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
  // No side padding: the category row scrolls edge to edge (it pads itself)
  content: { gap: t.spacing.xl, paddingVertical: t.spacing.xl },
  padded: { paddingHorizontal: t.spacing.xl },
  field: { gap: t.spacing.sm },
  month: { ...t.type.headline, color: t.colors.text },
  label: { ...t.type.label, color: t.colors.text },
  muted: { ...t.type.body, color: t.colors.textMuted },
  error: { ...t.type.label, color: t.colors.expense, textAlign: 'center' }
}))

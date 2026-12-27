import { zodResolver } from '@hookform/resolvers/zod'
import { toApiError, type Transaction } from '@expense/api-client'
import { amountSchema, formatMoney, formatShortDate } from '@expense/shared'
import { Stack, useLocalSearchParams, useRouter } from 'expo-router'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { ActivityIndicator, Alert, Pressable, ScrollView, Text, View } from 'react-native'
import { z } from 'zod'
import { Button } from '@/components/Button'
import { CategoryIcon } from '@/components/CategoryIcon'
import { CategoryPicker } from '@/components/CategoryPicker'
import { FormInput } from '@/components/FormInput'
import { HeaderButton } from '@/components/HeaderButton'
import { LoadingView } from '@/components/StatusViews'
import { applyApiErrors } from '@/lib/form-errors'
import { txLabel, useDeleteTransaction, useUpdateTransaction } from '@/lib/mutations'
import { useCategories, useTransaction } from '@/lib/queries'
import { makeStyles, useTheme } from '@/theme'

const TYPE_LABEL = { expense: 'Expense', income: 'Income', transfer: 'Transfer' } as const

// What the inputs hold: plain strings. An emptied note/merchant is sent as null (= remove it)
const editSchema = z.object({
  amount: amountSchema,
  merchant: z.string().trim().max(100),
  note: z.string().trim().max(200)
})

export default function EditTransactionScreen() {
  const styles = useStyles()
  const router = useRouter()
  // Route params are always strings: "/transaction/42" → id = "42"
  const { id } = useLocalSearchParams<{ id: string }>()
  const tx = useTransaction(Number(id))

  return (
    <View style={styles.screen}>
      <Stack.Screen
        options={{
          headerLeft: () => <HeaderButton title="Cancel" onPress={() => router.dismiss()} />
        }}
      />

      {tx.data ? (
        // key: another transaction gets a fresh form (useForm reads defaultValues only once)
        <EditForm key={tx.data.id} tx={tx.data} />
      ) : tx.isPending && tx.fetchStatus !== 'idle' ? (
        // Loading, or waiting for the network (offline: 'paused', LoadingView says so).
        // 'idle' + pending = the query is off (bad id in the URL) → the "not found" branch
        <LoadingView />
      ) : (
        // Request failed (deleted on another phone, offline) or the id in the URL is bad
        <View style={styles.center}>
          <Text style={styles.errorText}>
            {tx.error ? toApiError(tx.error).message : 'Transaction not found'}
          </Text>
          <Button title="Close" variant="secondary" onPress={() => router.dismiss()} />
        </View>
      )}
    </View>
  )
}

function EditForm({ tx }: { tx: Transaction }) {
  const t = useTheme()
  const styles = useStyles()
  const router = useRouter()

  // Transfers move money between your own accounts: no category to pick
  const canPickCategory = tx.type !== 'transfer'
  const categories = useCategories({ type: tx.type === 'income' ? 'income' : 'expense' })
  const [categoryId, setCategoryId] = useState(tx.categoryId)
  const category = categories.data?.find((c) => c.id === categoryId) ?? tx.category

  const {
    control,
    handleSubmit,
    setError,
    getValues,
    formState: { errors, isDirty, isSubmitting }
  } = useForm({
    resolver: zodResolver(editSchema),
    defaultValues: { amount: tx.amount, merchant: tx.merchant ?? '', note: tx.note ?? '' }
  })
  // isDirty only knows the text inputs; the category lives outside the form
  const changed = isDirty || categoryId !== tx.categoryId

  const updateTransaction = useUpdateTransaction()
  const onSubmit = handleSubmit(async (values) => {
    try {
      // mutateAsync (not mutate): wait for the server, close only when it said OK
      await updateTransaction.mutateAsync({
        id: tx.id,
        input: {
          amount: values.amount,
          categoryId,
          merchant: values.merchant || null,
          note: values.note || null
        }
      })
      router.dismiss()
    } catch (err) {
      // 400 on amount/note/merchant → under that input; anything else → above the form
      applyApiErrors(err, { setError, getValues })
    }
  })

  const deleteTransaction = useDeleteTransaction()
  const confirmDelete = () => {
    Alert.alert(
      'Delete this transaction?',
      `${formatMoney(tx.amount)} · ${txLabel(tx)}. Your balance is updated too. This can't be undone.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            // Same as add: close now, the row is already gone from the list (optimistic)
            deleteTransaction.mutate(tx)
            router.dismiss()
          }
        }
      ]
    )
  }

  const accountText = tx.toAccount ? `${tx.account.name} → ${tx.toAccount.name}` : tx.account.name

  return (
    <ScrollView
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="on-drag"
      // iOS: scrolls the focused input above the keyboard, wherever this screen sits
      automaticallyAdjustKeyboardInsets
    >
      {/* Save lives in the header: always visible, even with the keyboard open */}
      <Stack.Screen
        options={{
          headerRight: () => (
            <HeaderButton
              title="Save"
              primary
              disabled={!changed}
              loading={isSubmitting}
              onPress={() => void onSubmit()}
            />
          )
        }}
      />

      {/* What can't change here: type, account, date */}
      <View style={styles.summary}>
        <CategoryIcon category={category} size={48} />
        <View style={styles.summaryText}>
          <Text style={styles.summaryTitle}>{TYPE_LABEL[tx.type]}</Text>
          <Text style={styles.summaryMeta} numberOfLines={1}>
            {accountText} · {formatShortDate(tx.date)}
          </Text>
        </View>
      </View>

      {errors.root && <Text style={styles.rootError}>{errors.root.message}</Text>}

      <View style={styles.fields}>
        <FormInput
          control={control}
          name="amount"
          label="Amount (₹)"
          keyboardType="decimal-pad"
          placeholder="0"
        />
        <FormInput
          control={control}
          name="merchant"
          label="Merchant"
          placeholder="e.g. Swiggy"
          autoCapitalize="words"
        />
        <FormInput control={control} name="note" label="Note" placeholder="Add a note" />
      </View>

      {canPickCategory && (
        <View style={styles.categorySection}>
          <Text style={[styles.label, styles.padded]}>Category</Text>
          {categories.data ? (
            <CategoryPicker
              categories={categories.data}
              selectedId={categoryId}
              onSelect={setCategoryId}
            />
          ) : categories.isPending ? (
            <ActivityIndicator color={t.colors.primary} />
          ) : (
            <Pressable onPress={() => void categories.refetch()} style={styles.padded}>
              <Text style={styles.rootError}>
                {toApiError(categories.error).message} · Tap to retry
              </Text>
            </Pressable>
          )}
        </View>
      )}

      {/* At the very end, away from Save: deleting should never be a mis-tap */}
      <View style={styles.padded}>
        <Button
          title="Delete transaction"
          variant="danger"
          disabled={isSubmitting}
          onPress={confirmDelete}
        />
      </View>
    </ScrollView>
  )
}

const useStyles = makeStyles((t) => ({
  screen: { flex: 1, backgroundColor: t.colors.background },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: t.spacing.md,
    padding: t.spacing.xl
  },
  errorText: { ...t.type.body, color: t.colors.textMuted, textAlign: 'center' },
  // No side padding here: the category row scrolls edge to edge (it pads itself)
  content: { gap: t.spacing.xl, paddingVertical: t.spacing.xl },
  fields: { gap: t.spacing.lg, paddingHorizontal: t.spacing.xl },
  padded: { paddingHorizontal: t.spacing.xl },
  summary: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.spacing.md,
    paddingHorizontal: t.spacing.xl
  },
  summaryText: { flex: 1, gap: t.spacing.xs },
  summaryTitle: { ...t.type.headline, color: t.colors.text },
  summaryMeta: { ...t.type.caption, color: t.colors.textMuted },
  categorySection: { gap: t.spacing.sm },
  label: { ...t.type.label, color: t.colors.text },
  rootError: {
    ...t.type.label,
    color: t.colors.expense,
    textAlign: 'center',
    paddingHorizontal: t.spacing.xl
  }
}))

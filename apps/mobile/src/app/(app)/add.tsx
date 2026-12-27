import { toApiError } from '@expense/api-client'
import { randomUUID } from 'expo-crypto'
import { Stack, useRouter } from 'expo-router'
import { useState } from 'react'
import { ActivityIndicator, Pressable, Text, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { AccountPicker } from '@/components/AccountPicker'
import { Button } from '@/components/Button'
import { CategoryPicker } from '@/components/CategoryPicker'
import { Icon } from '@/components/Icon'
import { Numpad } from '@/components/Numpad'
import { formatAmountInput, isPositiveAmount, pressKey, toAmount } from '@/lib/amount-input'
import { useCreateExpense } from '@/lib/mutations'
import { useAccounts, useCategories, useSummary } from '@/lib/queries'
import { makeStyles, useTheme } from '@/theme'
import { icons } from '@/theme/icons'

// Amount-first: type the amount → tap a category → Save. The account is pre-picked.
export default function AddExpenseScreen() {
  const t = useTheme()
  const styles = useStyles()
  const router = useRouter()

  // A string, exactly as typed ("12.", "0.5"); see lib/amount-input.ts
  const [amount, setAmount] = useState('')
  const [categoryId, setCategoryId] = useState<number | null>(null)
  // null = "the user hasn't picked one", so the default below applies
  const [pickedAccountId, setPickedAccountId] = useState<number | null>(null)

  const categories = useCategories({ type: 'expense' })
  const accounts = useAccounts()
  // Already in the cache from Home, so this costs no extra request in the normal case
  const summary = useSummary()

  // Default account = the one used for the latest expense, else the first one (Cash).
  // Derived on every render instead of copied into state with an effect: when the
  // data arrives, the default simply appears, and a manual pick always wins.
  const accountIds = accounts.data?.map((a) => a.id) ?? []
  const lastUsedId = summary.data?.recentTransactions.find((tx) => tx.type === 'expense')?.account
    .id
  const defaultAccountId =
    lastUsedId !== undefined && accountIds.includes(lastUsedId)
      ? lastUsedId
      : (accountIds[0] ?? null)
  const accountId = pickedAccountId ?? defaultAccountId

  const empty = !isPositiveAmount(amount)
  const account = accounts.data?.find((a) => a.id === accountId)
  const category = categories.data?.find((c) => c.id === categoryId)

  const createExpense = useCreateExpense()
  const onSave = () => {
    if (empty || !account || !category) return
    createExpense.mutate({
      amount: toAmount(amount),
      account,
      category,
      date: new Date().toISOString(),
      // Made once, here: every retry / resend of this expense carries the same id
      clientId: randomUUID()
    })
    // Close right away: Home already shows the new row (optimistic update).
    // Offline: it waits on the phone and is sent once back online.
    // If the request fails, the mutation undoes that and shows an alert.
    router.dismiss()
  }

  return (
    // The native header handles the top; only the bottom (home indicator) needs a safe area
    <SafeAreaView style={styles.screen} edges={['bottom']}>
      {/* Options set from inside the screen, because the close button needs this screen's router */}
      <Stack.Screen
        options={{
          headerRight: () => (
            <Pressable
              // dismiss() closes the modal (pops the stack it was pushed on)
              onPress={() => router.dismiss()}
              accessibilityRole="button"
              accessibilityLabel="Close"
              hitSlop={t.spacing.md}
            >
              <Icon name={icons.close} size={22} color={t.colors.textMuted} />
            </Pressable>
          )
        }}
      />

      <View style={styles.amountArea}>
        <Text
          style={[styles.amount, empty && styles.amountEmpty]}
          numberOfLines={1}
          adjustsFontSizeToFit
          // Read the value, not "rupee one comma two five zero"
          accessibilityLabel={`Amount ${formatAmountInput(amount)}`}
          accessibilityLiveRegion="polite"
        >
          {formatAmountInput(amount)}
        </Text>
      </View>

      <View style={styles.pickers}>
        {categories.data ? (
          <CategoryPicker
            categories={categories.data}
            selectedId={categoryId}
            onSelect={setCategoryId}
          />
        ) : (
          <LoadState
            pending={categories.isPending}
            error={categories.error}
            onRetry={() => void categories.refetch()}
          />
        )}

        {accounts.data ? (
          <AccountPicker
            accounts={accounts.data}
            selectedId={accountId}
            onSelect={setPickedAccountId}
          />
        ) : (
          <LoadState
            pending={accounts.isPending}
            error={accounts.error}
            onRetry={() => void accounts.refetch()}
          />
        )}
      </View>

      <View style={styles.bottom}>
        <Numpad onKey={(key) => setAmount((v) => pressKey(v, key))} onClear={() => setAmount('')} />
        <Button title="Save" disabled={empty || !account || !category} onPress={onSave} />
      </View>
    </SafeAreaView>
  )
}

// Small inline loading / error line for a picker row
function LoadState({
  pending,
  error,
  onRetry
}: {
  pending: boolean
  error: unknown
  onRetry: () => void
}) {
  const t = useTheme()
  const styles = useStyles()

  if (pending) return <ActivityIndicator color={t.colors.primary} style={styles.loadState} />
  return (
    <Pressable onPress={onRetry} accessibilityRole="button" style={styles.loadState}>
      <Text style={styles.loadError}>{toApiError(error).message} · Tap to retry</Text>
    </Pressable>
  )
}

const useStyles = makeStyles((t) => ({
  screen: { flex: 1, backgroundColor: t.colors.background, gap: t.spacing.lg },
  amountArea: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: t.spacing.xl
  },
  amount: { ...t.type.display, ...t.type.amount, color: t.colors.text },
  // "₹0" before anything is typed looks like a hint, not a value
  amountEmpty: { color: t.colors.textMuted },
  // Pickers scroll sideways edge to edge, so they get no side padding here (their rows pad themselves)
  pickers: { gap: t.spacing.md },
  bottom: { gap: t.spacing.md, paddingHorizontal: t.spacing.xl, paddingBottom: t.spacing.lg },
  loadState: { paddingVertical: t.spacing.md, paddingHorizontal: t.spacing.xl },
  loadError: { ...t.type.caption, color: t.colors.expense, textAlign: 'center' }
}))

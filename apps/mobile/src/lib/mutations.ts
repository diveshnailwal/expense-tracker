import {
  qk,
  toApiError,
  type Account,
  type Category,
  type NewAccount,
  type Page,
  type Summary,
  type Transaction
} from '@expense/api-client'
import {
  formatMoney,
  type CreateBudgetInput,
  type CreateCategoryInput,
  type UpdateCategoryInput,
  type UpdateAccountInput,
  type UpdateBudgetInput,
  type UpdateTransactionInput
} from '@expense/shared'
import {
  mutationOptions,
  useMutation,
  useQueryClient,
  type InfiniteData,
  type QueryClient
} from '@tanstack/react-query'
import { Alert } from 'react-native'
import { api } from './api'
import { queryClient } from './query-client'

// Whole objects (not just ids): the optimistic row on Home needs the names and colors.
// `date` = when Save was tapped: an expense queued offline keeps that time, not the time it
// reaches the server. A string, because a queued expense is saved to the phone as JSON.
// `clientId` = a random id made once per expense (idempotency key): if the same save reaches
// the server twice, the server answers with the first row instead of adding a second one.
export type NewExpense = {
  amount: string
  account: Account
  category: Category
  date: string
  clientId: string
}

// The summary endpoint returns this many recent transactions
const RECENT_COUNT = 5

// After any transaction write: lists, balances, month totals and budget progress all change.
// The server computes those, so we refetch them instead of faking the numbers.
const refetchMoneyData = (queryClient: QueryClient) =>
  Promise.all([
    queryClient.invalidateQueries({ queryKey: qk.transactions.all }),
    queryClient.invalidateQueries({ queryKey: qk.accounts }),
    queryClient.invalidateQueries({ queryKey: qk.reports.all }),
    queryClient.invalidateQueries({ queryKey: qk.budgets.all })
  ])

// One options object for two places:
// - useMutation (the normal case)
// - setMutationDefaults: an expense queued offline is saved to the phone, but functions
//   can't be saved. After an app kill React Query finds them again by mutationKey.
// So: the module's queryClient (not useQueryClient(), this isn't inside a component), and all
// callbacks here, not on mutate() (the add screen closes right after mutate()).
// Also used to count expenses that haven't reached the server yet (lib/network.ts)
export const CREATE_EXPENSE_KEY = ['transactions', 'create'] as const

const createExpenseOptions = mutationOptions({
  mutationKey: CREATE_EXPENSE_KEY,
  // Offline → don't fail: wait (paused, saved with the cache) and send it when the phone is
  // back online. Every other mutation fails at once offline (default 'always', query-client.ts)
  networkMode: 'online',
  // No answer / 5xx (server asleep, timeout, bad network): try again, up to 3 more times
  // (after 1, 2, 4 s; if the phone went offline meanwhile, it waits for the network first).
  // Safe only because of clientId: a try that did reach the server is not saved twice.
  // 4xx (bad input, no access) won't fix itself → no retry.
  retry: (failureCount, error) => {
    const { status } = toApiError(error)
    return (status === null || status >= 500) && failureCount < 3
  },

  mutationFn: ({ amount, account, category, date, clientId }: NewExpense) =>
    api.transactions.create({
      type: 'expense',
      amount,
      accountId: account.id,
      categoryId: category.id,
      date: new Date(date),
      clientId
    }),
  // Runs before the request (offline too). Show the expense on Home immediately (optimistic update).
  onMutate: async (input) => {
    // A summary refetch already in flight would land after this and wipe the fake row
    await queryClient.cancelQueries({ queryKey: qk.reports.summary })

    const previous = queryClient.getQueryData<Summary>(qk.reports.summary)
    if (previous) {
      // Typed up front, so 'expense' / 'manual' stay literal types instead of widening to string
      const optimistic: Summary['recentTransactions'][number] = {
        // Negative = not from the server; the real row replaces it on refetch
        id: -Date.now(),
        userId: input.account.userId,
        accountId: input.account.id,
        toAccountId: null,
        categoryId: input.category.id,
        type: 'expense',
        amount: input.amount,
        note: null,
        merchant: null,
        date: input.date,
        source: 'manual',
        createdAt: input.date,
        account: input.account,
        category: input.category
      }
      queryClient.setQueryData<Summary>(qk.reports.summary, {
        ...previous,
        recentTransactions: [optimistic, ...previous.recentTransactions].slice(0, RECENT_COUNT)
      })
    }
    // Whatever we return here comes back in onError, to undo the change
    return { previous }
  },

  // The request failed: put the old summary back and tell the user what was lost
  onError: (error, input, result) => {
    if (result?.previous) queryClient.setQueryData(qk.reports.summary, result.previous)
    Alert.alert(
      'Expense not saved',
      `${formatMoney(input.amount)} for ${input.category.name}. ${toApiError(error).message}`
    )
  },

  // Success or failure: fetch the real data (balance, totals, budgets update a moment later)
  onSettled: () => refetchMoneyData(queryClient)
})

// Call once on app start, BEFORE the saved cache is restored (module scope in _layout)
export const setupMutationDefaults = () => {
  queryClient.setMutationDefaults(createExpenseOptions.mutationKey, createExpenseOptions)
}

export const useCreateExpense = () => useMutation(createExpenseOptions)

export type TransactionEdit = { id: number; input: UpdateTransactionInput }

// Not optimistic, on purpose: the edit screen waits for the server and only closes on
// success. A failed edit keeps the form open with the error, so nothing typed is lost.
export function useUpdateTransaction() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, input }: TransactionEdit) => api.transactions.update(id, input),
    // The server's answer is the new truth for this transaction's detail
    onSuccess: (tx) => queryClient.setQueryData(qk.transactions.detail(tx.id), tx),
    onSettled: () => refetchMoneyData(queryClient)
  })
}

type TxPages = InfiniteData<Page<Transaction>>

// Optimistic again: the row disappears right away and the edit screen closes.
// If the server says no, every list and Home get their rows back, plus an alert.
export function useDeleteTransaction() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (tx: Transaction) => api.transactions.remove(tx.id),

    onMutate: async (tx) => {
      // Refetches already on the way would land after this and bring the row back
      await Promise.all([
        queryClient.cancelQueries({ queryKey: qk.transactions.lists }),
        queryClient.cancelQueries({ queryKey: qk.reports.summary })
      ])

      // Snapshot first: every cached list (one per filter) and the Home summary
      const lists = queryClient.getQueriesData<TxPages>({ queryKey: qk.transactions.lists })
      const summary = queryClient.getQueryData<Summary>(qk.reports.summary)

      // setQueriesData (plural) updates every cached list at once, whatever its filter
      queryClient.setQueriesData<TxPages>({ queryKey: qk.transactions.lists }, (data) =>
        data
          ? {
              ...data,
              pages: data.pages.map((page) => ({
                ...page,
                items: page.items.filter((item) => item.id !== tx.id)
              }))
            }
          : data
      )
      if (summary) {
        queryClient.setQueryData<Summary>(qk.reports.summary, {
          ...summary,
          recentTransactions: summary.recentTransactions.filter((item) => item.id !== tx.id)
        })
      }

      return { lists, summary }
    },

    onError: (error, tx, result) => {
      // Put every snapshot back exactly as it was
      result?.lists.forEach(([key, data]) => queryClient.setQueryData(key, data))
      if (result?.summary) queryClient.setQueryData(qk.reports.summary, result.summary)
      Alert.alert(
        'Transaction not deleted',
        `${formatMoney(tx.amount)} · ${txLabel(tx)}. ${toApiError(error).message}`
      )
    },

    // It's gone on the server: drop its cached detail too, nothing should show it again
    onSuccess: (_, tx) => queryClient.removeQueries({ queryKey: qk.transactions.detail(tx.id) }),

    onSettled: () => refetchMoneyData(queryClient)
  })
}

// "Swiggy" / "Food" / "Transfer": how a transaction is named in alerts
export const txLabel = (tx: Pick<Transaction, 'type' | 'merchant' | 'category'>) =>
  tx.type === 'transfer' ? 'Transfer' : (tx.merchant ?? tx.category.name)

// ---------- Accounts ----------
// Not optimistic: these are forms. The screen waits (mutateAsync), and since onSettled
// returns the refetch promise, the list is already updated when the modal closes.
// refetchMoneyData: balances and totals change, and transaction rows show account names.

export function useCreateAccount() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (input: NewAccount) => api.accounts.create(input),
    onSettled: () => refetchMoneyData(queryClient)
  })
}

export function useUpdateAccount() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, input }: { id: number; input: UpdateAccountInput }) =>
      api.accounts.update(id, input),
    onSettled: () => refetchMoneyData(queryClient)
  })
}

export function useArchiveAccount() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: number) => api.accounts.archive(id),
    // Not returned, so mutateAsync doesn't wait for it: the edit screen closes first.
    // Waiting would refetch the list while the screen is open, and it would flash
    // "Account not found" (the archived account is no longer in the list)
    onSettled: () => {
      void refetchMoneyData(queryClient)
    }
  })
}

// ---------- Budgets ----------
// Only budget lists change (Home's section uses the same keys), so only qk.budgets.all

export function useCreateBudget() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (input: CreateBudgetInput) => api.budgets.create(input),
    // Returned → mutateAsync waits → the list already has the new budget when the modal closes
    onSettled: () => queryClient.invalidateQueries({ queryKey: qk.budgets.all })
  })
}

export function useUpdateBudget() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, input }: { id: number; input: UpdateBudgetInput }) =>
      api.budgets.update(id, input),
    onSettled: () => queryClient.invalidateQueries({ queryKey: qk.budgets.all })
  })
}

export function useDeleteBudget() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: number) => api.budgets.remove(id),
    // Not returned, same reason as archiving an account: close first, then refetch,
    // so the edit screen never shows "Budget not found" for a moment
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: qk.budgets.all })
    }
  })
}

// ---------- Categories ----------

export function useCreateCategory() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (input: CreateCategoryInput) => api.categories.create(input),
    // A new category only shows up in category lists (the pickers use the same keys)
    onSettled: () => queryClient.invalidateQueries({ queryKey: qk.categories.all })
  })
}

export function useUpdateCategory() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, input }: { id: number; input: UpdateCategoryInput }) =>
      api.categories.update(id, input),
    // Name / icon / color also show on transaction rows, Home and budgets
    onSettled: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: qk.categories.all }),
        refetchMoneyData(queryClient)
      ])
  })
}

export function useDeleteCategory() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: number) => api.categories.remove(id),
    // Only unused categories can be deleted, so only category lists change.
    // Not returned: close first, then refetch (no "Category not found" flash)
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: qk.categories.all })
    }
  })
}

import { qk, toApiError, type Account, type Category, type Summary } from '@expense/api-client'
import { formatMoney } from '@expense/shared'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { Alert } from 'react-native'
import { api } from './api'

// Whole objects (not just ids): the optimistic row on Home needs the names and colors
export type NewExpense = { amount: string; account: Account; category: Category }

// The summary endpoint returns this many recent transactions
const RECENT_COUNT = 5

// All callbacks live HERE, on useMutation, not on mutate(): the add screen closes right
// after mutate(), and callbacks passed to mutate() are skipped once their component is gone.
export function useCreateExpense() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ amount, account, category }: NewExpense) =>
      // No date: the server uses "now"
      api.transactions.create({
        type: 'expense',
        amount,
        accountId: account.id,
        categoryId: category.id
      }),

    // Runs before the request. Show the expense on Home immediately (optimistic update).
    onMutate: async (input) => {
      // A summary refetch already in flight would land after this and wipe the fake row
      await queryClient.cancelQueries({ queryKey: qk.reports.summary })

      const previous = queryClient.getQueryData<Summary>(qk.reports.summary)
      if (previous) {
        const now = new Date().toISOString()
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
          date: now,
          source: 'manual',
          createdAt: now,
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

    // Success or failure: fetch the real data. Balance, month totals and budgets are
    // computed by the server, so we don't fake those; they update a moment later.
    onSettled: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: qk.transactions.all }),
        queryClient.invalidateQueries({ queryKey: qk.accounts }),
        queryClient.invalidateQueries({ queryKey: qk.reports.all }),
        queryClient.invalidateQueries({ queryKey: qk.budgets.all })
      ])
  })
}

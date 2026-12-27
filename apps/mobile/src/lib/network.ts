import { onlineManager, useIsMutating } from '@tanstack/react-query'
import { useSyncExternalStore } from 'react'
import { CREATE_EXPENSE_KEY } from './mutations'

// Online / offline as React Query sees it (NetInfo feeds it, see query-client.ts).
// useSyncExternalStore: re-render whenever an outside value changes, without copying it into state
export const useIsOnline = () =>
  useSyncExternalStore(
    (onChange) => onlineManager.subscribe(onChange),
    () => onlineManager.isOnline()
  )

// Expenses that are on this phone but not on the server yet: queued offline, or being sent now
export const usePendingExpenses = () => useIsMutating({ mutationKey: CREATE_EXPENSE_KEY })

// "1 expense" / "3 expenses"
export const countExpenses = (n: number) => `${n} ${n === 1 ? 'expense' : 'expenses'}`

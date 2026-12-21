import type { AxiosInstance } from 'axios'
import type { CreateBudgetInput, MonthYearQuery, UpdateBudgetInput } from '@expense/shared'
import type { Budget, BudgetWithProgress } from './types'

export const createBudgetsApi = (http: AxiosInstance) => ({
  // month/year are required here: without them the server returns budgets of ALL months
  list: async (period: Required<MonthYearQuery>) =>
    (await http.get<BudgetWithProgress[]>('/budgets', { params: period })).data,

  // 409 if this category already has a budget for that month
  create: async (input: CreateBudgetInput) => (await http.post<Budget>('/budgets', input)).data,

  // Only the amount can change. There is no delete endpoint yet.
  update: async (id: number, input: UpdateBudgetInput) =>
    (await http.put<Budget>(`/budgets/${id}`, input)).data
})

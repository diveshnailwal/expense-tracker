import type { AxiosInstance } from 'axios'
import type { MonthYearQuery } from '@expense/shared'
import type { CategoryTotal, MonthTotal, Summary } from './types'

export const createReportsApi = (http: AxiosInstance) => ({
  // Home screen: total balance, this month's income/expense, last 5 transactions
  summary: async () => (await http.get<Summary>('/reports/summary')).data,

  // Expense per category for one month. No month/year = current month (server decides)
  categoryBreakdown: async (period: MonthYearQuery = {}) =>
    (await http.get<CategoryTotal[]>('/reports/category-breakdown', { params: period })).data,

  // Income vs expense for the last 6 months, oldest first
  monthlyTrend: async () => (await http.get<MonthTotal[]>('/reports/monthly-trend')).data
})

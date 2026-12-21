import type { AxiosInstance } from 'axios'
import type { CategoryQuery, CreateCategoryInput } from '@expense/shared'
import type { Category, MessageResponse } from './types'

export const createCategoriesApi = (http: AxiosInstance) => ({
  // User's own + system categories. No type = both income and expense
  list: async (query: CategoryQuery = {}) =>
    (await http.get<Category[]>('/categories', { params: query })).data,

  create: async (input: CreateCategoryInput) =>
    (await http.post<Category>('/categories', input)).data,

  // 404 for system categories, 409 if a transaction/budget still uses it
  remove: async (id: number) => (await http.delete<MessageResponse>(`/categories/${id}`)).data
})

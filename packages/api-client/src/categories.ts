import type { AxiosInstance } from 'axios'
import type { CategoryQuery, CreateCategoryInput, UpdateCategoryInput } from '@expense/shared'
import type { Category, MessageResponse } from './types'

export const createCategoriesApi = (http: AxiosInstance) => ({
  // User's own + system categories. No type = both income and expense
  list: async (query: CategoryQuery = {}) =>
    (await http.get<Category[]>('/categories', { params: query })).data,

  create: async (input: CreateCategoryInput) =>
    (await http.post<Category>('/categories', input)).data,

  // Name / icon / color only (not the type). 404 for system categories
  update: async (id: number, input: UpdateCategoryInput) =>
    (await http.put<Category>(`/categories/${id}`, input)).data,

  // 404 for system categories; 409 "Used by 3 transactions and 1 budget…" while still in use
  remove: async (id: number) => (await http.delete<MessageResponse>(`/categories/${id}`)).data
})

import { Response } from 'express'
import { AuthRequest } from '../middleware/auth'
import { idParamSchema } from '@expense/shared'
import { createCategorySchema, categoryQuerySchema, updateCategorySchema } from '@expense/shared'
import * as categoryService from '../services/categoryService'

// POST /api/categories
export const createCategory = async (req: AuthRequest, res: Response) => {
  const input = createCategorySchema.parse(req.body)
  const category = await categoryService.createCategory(req.userId!, input)
  res.status(201).json(category)
}

// GET /api/categories?type=expense
export const getCategories = async (req: AuthRequest, res: Response) => {
  const query = categoryQuerySchema.parse(req.query)
  const categories = await categoryService.listCategories(req.userId!, query)
  res.status(200).json(categories)
}

// PUT /api/categories/:id
export const updateCategory = async (req: AuthRequest, res: Response) => {
  const { id } = idParamSchema.parse(req.params)
  const input = updateCategorySchema.parse(req.body)
  const category = await categoryService.updateCategory(req.userId!, id, input)
  res.status(200).json(category)
}

// DELETE /api/categories/:id
export const deleteCategory = async (req: AuthRequest, res: Response) => {
  const { id } = idParamSchema.parse(req.params)
  await categoryService.deleteCategory(req.userId!, id)
  res.status(200).json({ message: 'Category deleted' })
}

import express from 'express'
import cors from 'cors'
import authRoutes from './routes/auth'
import accountRoutes from './routes/account'
import categoryRoutes from './routes/category'
import transactionRoutes from './routes/transaction'
import budgetRoutes from './routes/budget'
import reportRoutes from './routes/report'
import { notFoundHandler, errorHandler } from './middleware/errorHandler'

const app = express()

app.use(cors())
app.use(express.json())

app.use('/api/auth', authRoutes)
app.use('/api/accounts', accountRoutes)
app.use('/api/categories', categoryRoutes)
app.use('/api/transactions', transactionRoutes)
app.use('/api/budgets', budgetRoutes)
app.use('/api/reports', reportRoutes)

// Lets clients (and later the deploy platform) check the API is up
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok' })
})

app.get('/', (_req, res) => {
  res.json({ message: 'Expense Tracker API is running' })
})

// Must be registered LAST — after every route
app.use(notFoundHandler)
app.use(errorHandler)

export default app

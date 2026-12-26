import { env } from './config/env'
import app from './server'
import prisma from './lib/prisma'

const server = app.listen(env.PORT, () => {
  console.log(`Server running on port ${env.PORT}`)
})

// The host sends SIGTERM before it stops the app (on every redeploy); Ctrl+C sends SIGINT.
// Stop taking new requests, let the ones in progress finish, close the DB pool, exit.
const shutdown = (signal: string) => {
  console.log(`${signal} received, shutting down`)
  server.close(async () => {
    await prisma.$disconnect()
    process.exit(0)
  })
  // A stuck request must not keep the old version alive forever
  setTimeout(() => process.exit(1), 10_000).unref()
}

process.on('SIGTERM', () => shutdown('SIGTERM'))
process.on('SIGINT', () => shutdown('SIGINT'))

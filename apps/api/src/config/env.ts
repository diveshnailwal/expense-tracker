import dotenv from 'dotenv'
import { z } from 'zod'

// Reads apps/api/.env into process.env (local only: on the host the variables are set
// in its dashboard and there is no .env file). quiet = no "injected env" log line.
dotenv.config({ quiet: true })

const envSchema = z.object({
  PORT: z.coerce.number().int().positive().default(5000),
  DATABASE_URL: z.url({ protocol: /^postgres(ql)?$/, error: 'must be a postgresql:// URL' }),
  JWT_SECRET: z.string({ error: 'is missing' }).min(32, 'must be at least 32 characters'),
  // "https://a.com, https://b.com" → ['https://a.com', 'https://b.com']
  CORS_ORIGINS: z
    .string()
    .default('')
    .transform((list) =>
      list
        .split(',')
        .map((origin) => origin.trim())
        .filter(Boolean)
    ),
  TRUST_PROXY: z.coerce.number().int().min(0).default(0)
})

const result = envSchema.safeParse(process.env)

// Fail fast: better to refuse to start than to run and answer every request with a 500
if (!result.success) {
  console.error('❌ Invalid environment variables:')
  for (const issue of result.error.issues) {
    console.error(`   ${issue.path.join('.')}: ${issue.message}`)
  }
  process.exit(1)
}

export const env = result.data

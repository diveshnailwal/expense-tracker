import { env } from './config/env'
import app from './server'

app.listen(env.PORT, () => {
  console.log(`Server running on port ${env.PORT}`)
})

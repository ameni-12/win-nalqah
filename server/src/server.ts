import { createApp } from './app.ts'
import { env } from './config/env.ts'
import { connectDatabase, disconnectDatabase } from './lib/db.ts'
import { logger } from './lib/logger.ts'
import { loadSeedData } from './seed/loader.ts'

const { inMemory } = await connectDatabase(env.MONGODB_URI)
if (inMemory) {
  // No MONGODB_URI: a fresh in-memory database, filled with the seed data set on every start.
  const counts = await loadSeedData({ password: env.DEMO_PASSWORD })
  logger.info({ counts }, 'In-memory database seeded (demo password: DEMO_PASSWORD)')
}

const server = createApp().listen(env.PORT, () => {
  logger.info(`API listening on http://localhost:${env.PORT}/api/v1`)
})

let closing = false
async function shutdown(signal: string) {
  if (closing) return
  closing = true
  logger.info({ signal }, 'Shutting down')
  server.close()
  await disconnectDatabase()
  process.exit(0)
}
process.on('SIGINT', () => void shutdown('SIGINT'))
process.on('SIGTERM', () => void shutdown('SIGTERM'))

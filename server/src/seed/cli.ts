// `npm run seed:load` — replaces every collection of the database in MONGODB_URI with the seed data set.
import { env } from '../config/env.ts'
import { connectDatabase, disconnectDatabase } from '../lib/db.ts'
import { loadSeedData } from './loader.ts'

if (!env.MONGODB_URI) {
  console.error('Set MONGODB_URI in server/.env first. (`npm run dev` without it seeds an in-memory database automatically.)')
  process.exit(1)
}
if (env.NODE_ENV === 'production' && !process.argv.includes('--force')) {
  console.error('Refusing to wipe a production database. Re-run with --force if you really mean it.')
  process.exit(1)
}

await connectDatabase(env.MONGODB_URI)
try {
  const counts = await loadSeedData({ password: env.DEMO_PASSWORD })
  console.log('Seed data loaded. Every demo account uses DEMO_PASSWORD.')
  console.table(counts)
} finally {
  await disconnectDatabase()
}

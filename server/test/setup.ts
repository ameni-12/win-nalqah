import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { afterAll, beforeAll } from 'vitest'
import { connectDatabase, disconnectDatabase } from '../src/lib/db.ts'
import { loadSeedData, SEED_DIR } from '../src/seed/loader.ts'

export const DEMO_PASSWORD = 'demo1234'
export const manifest = JSON.parse(readFileSync(join(SEED_DIR, 'manifest.json'), 'utf8')) as {
  anchor: string
  counts: Record<string, number>
}
/** Raw seed documents, for expectations computed independently of the API. */
export const seed = <T = Record<string, unknown>>(name: string): T[] => JSON.parse(readFileSync(join(SEED_DIR, `${name}.json`), 'utf8'))

/** Fresh in-memory MongoDB with the seed data set at its original dates (no shift). */
export function useSeededDatabase() {
  beforeAll(async () => {
    await connectDatabase()
    await loadSeedData({ password: DEMO_PASSWORD, now: new Date(manifest.anchor) })
  })
  afterAll(async () => {
    await disconnectDatabase()
  })
}

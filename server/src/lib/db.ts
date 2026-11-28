import mongoose from 'mongoose'
import { logger } from './logger.ts'

mongoose.set('strictQuery', true)

let memoryServer: { stop: () => Promise<unknown>; getUri: (db?: string) => string } | undefined

/**
 * Connects to `uri`, or — when none is given — to a throwaway in-memory MongoDB
 * (development and tests only; the package is a dev dependency).
 */
export async function connectDatabase(uri?: string): Promise<{ inMemory: boolean }> {
  let target = uri
  if (!target) {
    const { MongoMemoryServer } = await import('mongodb-memory-server')
    memoryServer = await MongoMemoryServer.create()
    target = memoryServer.getUri('win-nalqah')
  }
  await mongoose.connect(target, { serverSelectionTimeoutMS: 10_000 })
  logger.info({ inMemory: !uri }, 'Connected to MongoDB')
  return { inMemory: !uri }
}

export async function disconnectDatabase(): Promise<void> {
  await mongoose.disconnect()
  await memoryServer?.stop()
  memoryServer = undefined
}

export const isDatabaseUp = () => mongoose.connection.readyState === 1

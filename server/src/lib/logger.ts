import { pino } from 'pino'
import { env } from '../config/env.ts'

const defaultLevel = { development: 'debug', test: 'silent', production: 'info' } as const

export const logger = pino({
  level: env.LOG_LEVEL ?? defaultLevel[env.NODE_ENV],
  redact: ['req.headers.authorization', 'req.headers.cookie', 'res.headers["set-cookie"]'],
  // Human-readable logs while developing; JSON lines everywhere else.
  transport: env.NODE_ENV === 'development' ? { target: 'pino-pretty', options: { translateTime: 'HH:MM:ss' } } : undefined,
})

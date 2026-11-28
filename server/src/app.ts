import cors from 'cors'
import express from 'express'
import helmet from 'helmet'
import { pinoHttp } from 'pino-http'
import { env } from './config/env.ts'
import { isDatabaseUp } from './lib/db.ts'
import { logger } from './lib/logger.ts'
import { errorHandler, notFoundHandler } from './middleware/error-handler.ts'
import { catalogRouter } from './modules/catalog/catalog.routes.ts'

/** Builds the Express app without listening, so tests can drive it with supertest. */
export function createApp() {
  const app = express()

  app.disable('x-powered-by')
  app.set('query parser', 'simple')
  app.use(helmet())
  app.use(cors({ origin: env.CORS_ORIGINS, credentials: true }))
  app.use(express.json({ limit: '100kb' }))
  if (env.NODE_ENV !== 'test') app.use(pinoHttp({ logger, autoLogging: { ignore: (req) => req.url === '/api/v1/health' } }))

  const api = express.Router()
  api.get('/health', (_req, res) => {
    const database = isDatabaseUp() ? 'up' : 'down'
    res.status(database === 'up' ? 200 : 503).json({ status: database === 'up' ? 'ok' : 'degraded', database, uptime: Math.round(process.uptime()) })
  })
  api.use(catalogRouter)

  app.use('/api/v1', api)
  app.use(notFoundHandler)
  app.use(errorHandler)
  return app
}

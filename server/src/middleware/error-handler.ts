import type { ErrorRequestHandler, RequestHandler } from 'express'
import { HttpError } from '../lib/errors.ts'
import { logger } from '../lib/logger.ts'

export const notFoundHandler: RequestHandler = (_req, res) => {
  res.status(404).json({ message: 'This endpoint does not exist.' })
}

/**
 * Every error leaves as `{ message, details? }` (the shape the frontend's getErrorMessage reads).
 * Unexpected errors are logged with the request and never leak internals to the client.
 */
// Express recognises error handlers by their four parameters, so `_next` must stay.
// eslint-disable-next-line @typescript-eslint/no-unused-vars
export const errorHandler: ErrorRequestHandler = (error, req, res, _next) => {
  if (error instanceof HttpError) {
    res.status(error.status).json({ message: error.message, ...(error.details !== undefined && { details: error.details }) })
    return
  }
  // Malformed JSON bodies and oversized payloads from express.json().
  if (typeof error?.status === 'number' && error.status >= 400 && error.status < 500 && error.expose) {
    res.status(error.status).json({ message: error.type === 'entity.too.large' ? 'Request body is too large.' : 'Request body is not valid JSON.' })
    return
  }
  logger.error({ err: error, method: req.method, url: req.originalUrl }, 'Unhandled error')
  res.status(500).json({ message: 'Something went wrong on our side. Please try again.' })
}

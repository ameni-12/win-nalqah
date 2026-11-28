/** Error with an HTTP status; the error handler turns it into `{ message, details? }`. */
export class HttpError extends Error {
  readonly status: number
  readonly details?: unknown

  constructor(status: number, message: string, details?: unknown) {
    super(message)
    this.name = 'HttpError'
    this.status = status
    this.details = details
  }
}

export const notFound = (message = 'Not found.') => new HttpError(404, message)
export const badRequest = (message: string, details?: unknown) => new HttpError(400, message, details)

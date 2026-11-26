import { isAxiosError } from 'axios'

/** Error with an HTTP-like status, thrown by mock services the same way the API client surfaces errors. */
export class ApiError extends Error {
  readonly status: number

  constructor(status: number, message: string) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

/** User-facing message for any error thrown by a service. */
export function getErrorMessage(error: unknown, fallback = 'Something went wrong. Please try again.'): string {
  if (error instanceof ApiError) return error.message
  if (isAxiosError<{ message?: string }>(error)) return error.response?.data?.message ?? fallback
  return fallback
}

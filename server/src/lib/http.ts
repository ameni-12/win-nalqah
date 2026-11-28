import { isValidObjectId, Types } from 'mongoose'
import { z } from 'zod'
import { badRequest, notFound } from './errors.ts'

/** Parses query/body input; invalid input becomes a 400 with the list of problems. */
export function parseInput<T extends z.ZodType>(schema: T, input: unknown): z.infer<T> {
  const result = schema.safeParse(input)
  if (!result.success) {
    throw badRequest(
      'Some request parameters are invalid.',
      result.error.issues.map((issue) => ({ path: issue.path.join('.'), message: issue.message })),
    )
  }
  return result.data
}

/** Route ids that are not ObjectIds can't match anything, so they are a 404 rather than a 400. */
export function objectIdParam(value: string | string[] | undefined, what = 'Resource'): Types.ObjectId {
  if (typeof value !== 'string' || !isValidObjectId(value)) throw notFound(`${what} not found.`)
  return new Types.ObjectId(value)
}

export const objectIdString = z.string().refine((value) => isValidObjectId(value), 'Must be a valid id.')

/** Query-string booleans as sent by Axios ("true" / "false"). */
export const queryBoolean = z.enum(['true', 'false']).transform((value) => value === 'true')

export const pagination = {
  page: z.coerce.number().int().min(1).default(1),
  /** Generous default: some pages (a shop's products) request lists without a page size. */
  pageSize: z.coerce.number().int().min(1).max(100).default(50),
}

export interface Paginated<T> {
  items: T[]
  total: number
  page: number
  pageSize: number
}

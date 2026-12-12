import { describe, expect, it } from 'vitest'
import { contactSchema, MESSAGE_MAX_LENGTH } from './contact-schema'

const valid = {
  name: 'Amira Ben Ali',
  email: 'amira@demo.example',
  subject: 'Question about delivery',
  message: 'Do you deliver to Sfax within two days?',
}

/** Fields that failed validation (a field with several broken rules is listed once). */
const errorPaths = (input: unknown) => {
  const result = contactSchema.safeParse(input)
  return result.success ? [] : [...new Set(result.error.issues.map((issue) => issue.path.join('.')))]
}

describe('contactSchema', () => {
  it('accepts a complete message', () => {
    expect(errorPaths(valid)).toEqual([])
  })

  it('requires every field', () => {
    expect(errorPaths({ name: '', email: '', subject: '', message: '' })).toEqual(['name', 'email', 'subject', 'message'])
  })

  it('rejects an invalid email with a readable sentence', () => {
    const result = contactSchema.safeParse({ ...valid, email: 'amira@' })
    expect(result.success).toBe(false)
    expect(result.error?.issues[0].message).toBe('Enter a valid email address.')
  })

  it('trims whitespace before validating', () => {
    expect(errorPaths({ ...valid, name: '   ', message: '          ' })).toEqual(['name', 'message'])
    expect(contactSchema.parse({ ...valid, subject: '  Hello there  ' }).subject).toBe('Hello there')
  })

  it('bounds the message length', () => {
    expect(errorPaths({ ...valid, message: 'too short' })).toEqual(['message'])
    expect(errorPaths({ ...valid, message: 'a'.repeat(MESSAGE_MAX_LENGTH) })).toEqual([])
    expect(errorPaths({ ...valid, message: 'a'.repeat(MESSAGE_MAX_LENGTH + 1) })).toEqual(['message'])
  })
})

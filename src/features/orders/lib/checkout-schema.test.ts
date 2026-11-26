import { describe, expect, it } from 'vitest'
import { deliveryFeeFor, DELIVERY_FEE, FREE_DELIVERY_THRESHOLD } from '@/config/commerce'
import { passwordStrength, registerSchema } from '@/features/auth/lib/auth-schemas'
import { checkoutSchema } from './checkout-schema'

const valid = {
  name: 'Amira Ben Ali',
  phone: '20 123 456',
  fulfilment: 'delivery' as const,
  street: '14 Avenue de la Demo',
  city: 'Sousse',
  governorate: 'Sousse',
  note: '',
}

const errorPaths = (input: unknown) => {
  const result = checkoutSchema.safeParse(input)
  return result.success ? [] : result.error.issues.map((issue) => issue.path.join('.'))
}

describe('checkoutSchema', () => {
  it('accepts a complete delivery order', () => {
    expect(errorPaths(valid)).toEqual([])
  })

  it('requires the address only for delivery', () => {
    const noAddress = { ...valid, street: '', city: '', governorate: '' }
    expect(errorPaths(noAddress)).toEqual(['street', 'city', 'governorate'])
    expect(errorPaths({ ...noAddress, fulfilment: 'pickup' })).toEqual([])
  })

  it('validates Tunisian phone numbers', () => {
    for (const phone of ['20123456', '+216 20 123 456', '20 123 456']) expect(errorPaths({ ...valid, phone })).toEqual([])
    for (const phone of ['1234', '20-123-456', '+33 6 12 34 56 78']) expect(errorPaths({ ...valid, phone })).toEqual(['phone'])
  })
})

describe('deliveryFeeFor', () => {
  it('charges delivery below the free threshold only', () => {
    expect(deliveryFeeFor(FREE_DELIVERY_THRESHOLD - 1, 'delivery')).toBe(DELIVERY_FEE)
    expect(deliveryFeeFor(FREE_DELIVERY_THRESHOLD, 'delivery')).toBe(0)
    expect(deliveryFeeFor(10, 'pickup')).toBe(0)
  })
})

describe('registerSchema and passwordStrength', () => {
  const account = { role: 'customer', name: 'Amira', email: 'a@demo.example', password: 'abcdefg1', terms: true }

  it('requires a letter, a digit, 8 characters and accepted terms', () => {
    expect(registerSchema.safeParse(account).success).toBe(true)
    expect(registerSchema.safeParse({ ...account, password: 'abcdefgh' }).success).toBe(false)
    expect(registerSchema.safeParse({ ...account, password: 'a1' }).success).toBe(false)
    expect(registerSchema.safeParse({ ...account, terms: false }).success).toBe(false)
  })

  it('scores password strength from 0 to 4', () => {
    expect(passwordStrength('abc')).toBe(0)
    expect(passwordStrength('abcdefg1')).toBe(1)
    expect(passwordStrength('Abcdefghijk1!')).toBe(4)
  })
})

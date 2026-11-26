import { z } from 'zod'

const email = z.string().trim().min(1, 'Enter your email.').email('Enter a valid email address.')

export const loginSchema = z.object({
  email,
  password: z.string().min(1, 'Enter your password.'),
})

export const registerSchema = z.object({
  role: z.enum(['customer', 'seller']),
  name: z.string().trim().min(2, 'Enter your full name.').max(60, 'Keep it under 60 characters.'),
  email,
  password: z
    .string()
    .min(8, 'Use at least 8 characters.')
    .regex(/[A-Za-z]/, 'Include at least one letter.')
    .regex(/\d/, 'Include at least one number.'),
  terms: z.literal(true, { error: 'Please accept the terms to continue.' }),
})

/** Tunisian mobile/landline: 8 digits, optional +216 prefix, spaces allowed. */
export const tunisianPhone = z
  .string()
  .trim()
  .regex(/^(\+216\s?)?(\d{2}\s?\d{3}\s?\d{3})$/, 'Enter an 8-digit Tunisian phone number.')

export const profileSchema = z.object({
  name: z.string().trim().min(2, 'Enter your full name.').max(60),
  phone: z.union([tunisianPhone, z.literal('')]),
  city: z.string().trim().max(40),
})

export type LoginValues = z.infer<typeof loginSchema>
export type RegisterValues = z.infer<typeof registerSchema>
export type ProfileValues = z.infer<typeof profileSchema>

/** 0–4 strength score for the password meter. */
export function passwordStrength(password: string): number {
  let score = 0
  if (password.length >= 8) score++
  if (password.length >= 12) score++
  if (/[a-z]/.test(password) && /[A-Z]/.test(password)) score++
  if (/\d/.test(password) && /[^A-Za-z0-9]/.test(password)) score++
  return score
}

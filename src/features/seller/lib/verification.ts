import { z } from 'zod'
import type { VerificationDocument, VerificationStatus } from '@/types/seller'

export const VERIFICATION_DOCUMENTS: { value: VerificationDocument; label: string; hint: string }[] = [
  { value: 'rne_extract', label: 'RNE extract', hint: 'Registre National des Entreprises identifier' },
  { value: 'tax_card', label: 'Tax registration card', hint: 'Matricule fiscal, e.g. 1234567A' },
  { value: 'artisan_card', label: 'Artisan card', hint: 'Carte professionnelle d’artisan (ONAT)' },
]

export const verificationSchema = z.object({
  document: z.enum(['rne_extract', 'tax_card', 'artisan_card']),
  registrationNumber: z
    .string()
    .trim()
    .min(5, 'Enter the number printed on your document.')
    .max(30, 'That number looks too long.')
    .regex(/^[A-Za-z0-9/ -]+$/, 'Use letters, digits, spaces, "/" or "-" only.'),
  note: z.string().trim().max(300, 'Keep the note under 300 characters.'),
  confirm: z.literal(true, { error: 'Please confirm the information is accurate.' }),
})

export type VerificationValues = z.infer<typeof verificationSchema>

/** A request can be (re)submitted only before review starts or after a rejection. */
export const canRequestVerification = (status: VerificationStatus) => status === 'unverified' || status === 'rejected'

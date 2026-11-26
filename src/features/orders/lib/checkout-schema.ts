import { z } from 'zod'
import { tunisianPhone } from '@/features/auth/lib/auth-schemas'

/** Checkout form; the address is required only for home delivery. */
export const checkoutSchema = z
  .object({
    name: z.string().trim().min(2, 'Enter the name for this order.'),
    phone: tunisianPhone,
    fulfilment: z.enum(['delivery', 'pickup']),
    street: z.string().trim(),
    city: z.string().trim(),
    governorate: z.string(),
    note: z.string().trim().max(300, 'Keep the note under 300 characters.'),
  })
  .superRefine((values, ctx) => {
    if (values.fulfilment !== 'delivery') return
    if (values.street.length < 5) ctx.addIssue({ code: 'custom', path: ['street'], message: 'Enter your street address.' })
    if (values.city.length < 2) ctx.addIssue({ code: 'custom', path: ['city'], message: 'Enter your city.' })
    if (!values.governorate) ctx.addIssue({ code: 'custom', path: ['governorate'], message: 'Choose a governorate.' })
  })

export type CheckoutValues = z.infer<typeof checkoutSchema>

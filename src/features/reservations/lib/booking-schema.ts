import { z } from 'zod'
import { tunisianPhone } from '@/features/auth/lib/auth-schemas'

export const bookingSchema = z.object({
  name: z.string().trim().min(2, 'Enter the name for this booking.'),
  phone: tunisianPhone,
  note: z.string().trim().max(300, 'Keep the note under 300 characters.'),
})

export type BookingValues = z.infer<typeof bookingSchema>

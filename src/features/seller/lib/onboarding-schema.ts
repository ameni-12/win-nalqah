import { z } from 'zod'
import { TUNISIAN_GOVERNORATES } from '@/config/commerce'
import { tunisianPhone } from '@/features/auth/lib/auth-schemas'
import type { ShopInput } from '@/types/seller'

const time = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, 'Use the HH:mm format.')

const day = z.object({ weekday: z.number().int().min(0).max(6), open: z.boolean(), from: time, to: time })

/** Onboarding wizard form. Each step validates its own fields (see `ONBOARDING_STEPS`). */
export const onboardingSchema = z.object({
  name: z.string().trim().min(3, 'Use at least 3 characters.').max(60, 'Keep it under 60 characters.'),
  categorySlug: z.string().min(1, 'Choose the category that fits your shop best.'),
  description: z
    .string()
    .trim()
    .min(20, 'Describe your shop in at least 20 characters.')
    .max(200, 'Keep the summary under 200 characters.'),
  city: z.string().trim().min(2, 'Enter your city or town.').max(40),
  governorate: z.enum(TUNISIAN_GOVERNORATES, { error: 'Choose a governorate.' }),
  phone: tunisianPhone,
  /** Empty when the shop's WhatsApp number is its phone number. */
  whatsapp: z.union([tunisianPhone, z.literal('')]),
  email: z.union([z.string().trim().email('Enter a valid email address.'), z.literal('')]),
  hours: z
    .array(day)
    .length(7)
    .superRefine((days, ctx) => {
      if (!days.some((item) => item.open)) {
        ctx.addIssue({ code: 'custom', message: 'Open at least one day a week.' })
      }
      days.forEach((item, index) => {
        if (item.open && item.from >= item.to) {
          ctx.addIssue({ code: 'custom', path: [index, 'to'], message: 'Closing time must be after opening time.' })
        }
      })
    }),
})

export type OnboardingValues = z.infer<typeof onboardingSchema>

export const ONBOARDING_STEPS = [
  { id: 'details', title: 'Your shop', fields: ['name', 'categorySlug', 'description'] },
  { id: 'location', title: 'Location & contact', fields: ['city', 'governorate', 'phone', 'whatsapp', 'email'] },
  { id: 'hours', title: 'Opening hours', fields: ['hours'] },
  { id: 'review', title: 'Review', fields: [] },
] as const satisfies readonly { id: string; title: string; fields: readonly (keyof OnboardingValues)[] }[]

/** "20 123 456" or "+216 20123456" → "21620123456" (international format for wa.me links). */
export function toWhatsAppNumber(phone: string): string {
  const digits = phone.replace(/\D/g, '')
  return digits.length === 8 ? `216${digits}` : digits
}

export function toShopInput(values: OnboardingValues): ShopInput {
  return {
    name: values.name.trim(),
    categorySlug: values.categorySlug,
    description: values.description.trim(),
    location: { city: values.city.trim(), governorate: values.governorate },
    contact: {
      phone: values.phone.trim(),
      whatsapp: toWhatsAppNumber(values.whatsapp || values.phone),
      email: values.email.trim() || undefined,
    },
    weeklyHours: values.hours,
  }
}

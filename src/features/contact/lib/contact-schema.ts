import { z } from 'zod'

export const MESSAGE_MAX_LENGTH = 1000

/** Validation for the contact form; every message is written for the visitor, not the developer. */
export const contactSchema = z.object({
  name: z.string().trim().min(2, 'Enter your name.').max(60, 'Keep your name under 60 characters.'),
  email: z.string().trim().min(1, 'Enter your email.').email('Enter a valid email address.'),
  subject: z.string().trim().min(3, 'Tell us the subject in a few words.').max(100, 'Keep the subject under 100 characters.'),
  message: z
    .string()
    .trim()
    .min(10, 'Write at least 10 characters so we can help you.')
    .max(MESSAGE_MAX_LENGTH, `Keep your message under ${MESSAGE_MAX_LENGTH} characters.`),
})

export type ContactValues = z.infer<typeof contactSchema>

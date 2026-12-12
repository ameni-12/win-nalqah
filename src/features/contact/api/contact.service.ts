import { env } from '@/config/env'
import { apiClient } from '@/lib/api-client'
import { loadMocks } from '@/lib/mock-loader'
import type { ContactMessage, ContactMessageInput } from '@/types/contact'

/** Contract: `POST /contact` stores the message and answers with its public reference. */
export async function sendContactMessage(input: ContactMessageInput): Promise<Pick<ContactMessage, 'reference'>> {
  if (env.useMocks) {
    const { db, mockResponse, newId, newReference } = await loadMocks()
    await mockResponse(null, 600)
    const message: ContactMessage = {
      ...input,
      id: newId('msg'),
      reference: newReference('CT'),
      createdAt: new Date().toISOString(),
    }
    db.contactMessages.save([...db.contactMessages.all(), message])
    return { reference: message.reference }
  }

  const { data } = await apiClient.post<Pick<ContactMessage, 'reference'>>('/contact', input)
  return data
}

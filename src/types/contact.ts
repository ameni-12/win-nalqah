/** What the visitor types into the contact form. */
export interface ContactMessageInput {
  name: string
  email: string
  subject: string
  message: string
}

/** A stored contact message. `reference` is the public number shown to the visitor. */
export interface ContactMessage extends ContactMessageInput {
  id: string
  reference: string
  /** ISO 8601. */
  createdAt: string
}

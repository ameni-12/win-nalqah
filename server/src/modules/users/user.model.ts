import { model, Schema, type InferSchemaType } from 'mongoose'

export const USER_ROLES = ['customer', 'seller', 'admin'] as const
export const USER_STATUSES = ['active', 'suspended'] as const

const userSchema = new Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 80 },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    /** bcrypt hash; never returned unless explicitly selected. */
    passwordHash: { type: String, required: true, select: false },
    role: { type: String, enum: USER_ROLES, required: true, index: true },
    phone: { type: String, default: null },
    city: { type: String, default: null },
    governorate: { type: String, default: null },
    status: { type: String, enum: USER_STATUSES, default: 'active' },
    emailVerified: { type: Boolean, default: false },
  },
  { versionKey: false, timestamps: true },
)

export type UserDoc = InferSchemaType<typeof userSchema>
export const User = model('User', userSchema)

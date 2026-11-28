import { model, Schema, type InferSchemaType } from 'mongoose'
import { ratingSchema } from '../shared-schemas.ts'

export const SERVICE_STATUSES = ['active', 'hidden'] as const

const time = { type: String, required: true, match: /^([01]\d|2[0-3]):[0-5]\d$/ }

const serviceSchema = new Schema(
  {
    shopId: { type: Schema.Types.ObjectId, ref: 'Shop', required: true, index: true },
    categoryId: { type: Schema.Types.ObjectId, ref: 'Category', required: true, index: true },
    name: { type: String, required: true, trim: true, maxlength: 100 },
    slug: { type: String, required: true, unique: true },
    description: { type: String, default: '' },
    images: { type: [String], default: [] },
    /** TND; null when quoted on request. */
    price: { type: Number, default: null, min: 0 },
    durationMinutes: { type: Number, required: true, min: 15 },
    /** Parallel bookings allowed per slot. */
    capacity: { type: Number, required: true, min: 1 },
    availability: [new Schema({ weekday: { type: Number, min: 0, max: 6, required: true }, start: time, end: time }, { _id: false })],
    highlights: { type: [String], default: [] },
    status: { type: String, enum: SERVICE_STATUSES, default: 'active' },
    rating: { type: ratingSchema, default: () => ({}) },
    searchText: { type: String, select: false },
    deletedAt: { type: Date, default: null },
  },
  { versionKey: false, timestamps: true },
)

export type ServiceDoc = InferSchemaType<typeof serviceSchema>
export const Service = model('Service', serviceSchema)

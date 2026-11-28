import { model, Schema, type InferSchemaType } from 'mongoose'
import { ratingSchema } from '../shared-schemas.ts'

export const VERIFICATION_STATUSES = ['unverified', 'pending', 'verified', 'rejected', 'suspended'] as const
export const VERIFICATION_DOCUMENTS = ['rne_extract', 'tax_card', 'artisan_card'] as const

const time = { type: String, required: true, match: /^([01]\d|2[0-3]):[0-5]\d$/ }

const shopSchema = new Schema(
  {
    ownerId: { type: Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    name: { type: String, required: true, trim: true, maxlength: 60 },
    slug: { type: String, required: true, unique: true },
    description: { type: String, required: true, maxlength: 200 },
    about: { type: String, default: null },
    categoryId: { type: Schema.Types.ObjectId, ref: 'Category', required: true, index: true },
    imageUrl: { type: String, default: null },
    logoUrl: { type: String, default: null },
    location: {
      area: { type: String, default: null },
      city: { type: String, required: true, index: true },
      governorate: { type: String, required: true },
      geo: {
        type: { type: String, enum: ['Point'], default: 'Point' },
        coordinates: { type: [Number], required: true }, // [lng, lat]
      },
    },
    openingHours: {
      type: [new Schema({ weekday: { type: Number, min: 0, max: 6, required: true }, open: Boolean, from: time, to: time }, { _id: false })],
      validate: [(days: unknown[]) => days.length === 7, 'Opening hours must list all 7 days.'],
    },
    contact: {
      phone: { type: String, default: null },
      whatsapp: { type: String, default: null },
      email: { type: String, default: null },
      website: { type: String, default: null },
    },
    socialLinks: { type: [new Schema({ label: String, url: String }, { _id: false })], default: [] },
    isFeatured: { type: Boolean, default: false, index: true },
    verification: {
      status: { type: String, enum: VERIFICATION_STATUSES, default: 'unverified', index: true },
      request: {
        type: new Schema(
          { document: { type: String, enum: VERIFICATION_DOCUMENTS }, registrationNumber: String, note: String, submittedAt: Date },
          { _id: false },
        ),
        default: undefined,
      },
      reviewedAt: Date,
      rejectionReason: String,
      suspendedReason: String,
    },
    rating: { type: ratingSchema, default: () => ({}) },
    /** Normalised name + description for accent-insensitive search. */
    searchText: { type: String, select: false, index: true },
    deletedAt: { type: Date, default: null },
  },
  { versionKey: false, timestamps: true },
)
shopSchema.index({ 'location.geo': '2dsphere' })

export type ShopDoc = InferSchemaType<typeof shopSchema>
export const Shop = model('Shop', shopSchema)

/** Shops visible to the public: not deleted and not suspended by an admin. */
export const PUBLIC_SHOP_FILTER = { deletedAt: null, 'verification.status': { $ne: 'suspended' as const } }

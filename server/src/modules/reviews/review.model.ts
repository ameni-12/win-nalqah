import { model, Schema, type InferSchemaType } from 'mongoose'

export const REVIEW_TARGETS = ['shop', 'product', 'service'] as const

const reviewSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    targetType: { type: String, enum: REVIEW_TARGETS, required: true },
    targetId: { type: Schema.Types.ObjectId, required: true },
    shopId: { type: Schema.Types.ObjectId, ref: 'Shop', required: true, index: true },
    rating: { type: Number, required: true, min: 1, max: 5, validate: Number.isInteger },
    comment: { type: String, default: null, maxlength: 1000 },
    /** True when backed by the reviewer's own completed order or booking (`source`). */
    verified: { type: Boolean, default: false },
    source: {
      type: new Schema({ type: { type: String, enum: ['order', 'reservation'] }, id: Schema.Types.ObjectId }, { _id: false }),
      default: null,
    },
    status: { type: String, enum: ['published', 'hidden'], default: 'published' },
    reply: { type: new Schema({ text: String, at: Date }, { _id: false }), default: null },
  },
  { versionKey: false, timestamps: true },
)
reviewSchema.index({ userId: 1, targetType: 1, targetId: 1 }, { unique: true })
reviewSchema.index({ targetType: 1, targetId: 1, createdAt: -1 })

export type ReviewDoc = InferSchemaType<typeof reviewSchema>
export const Review = model('Review', reviewSchema)

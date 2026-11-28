import { model, Schema, type InferSchemaType } from 'mongoose'

const favoriteSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    kind: { type: String, enum: ['product', 'shop', 'service'], required: true },
    targetId: { type: Schema.Types.ObjectId, required: true },
  },
  { versionKey: false, timestamps: { createdAt: true, updatedAt: false } },
)
favoriteSchema.index({ userId: 1, kind: 1, targetId: 1 }, { unique: true })

export type FavoriteDoc = InferSchemaType<typeof favoriteSchema>
export const Favorite = model('Favorite', favoriteSchema)

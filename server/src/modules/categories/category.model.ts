import { model, Schema, type InferSchemaType } from 'mongoose'

export const CATEGORY_ICONS = ['fashion', 'food', 'crafts', 'home', 'beauty', 'services'] as const

const categorySchema = new Schema(
  {
    slug: { type: String, required: true, unique: true, trim: true },
    name: { type: String, required: true, trim: true },
    description: { type: String, default: '' },
    icon: { type: String, enum: CATEGORY_ICONS, required: true },
    imageUrl: { type: String, default: null },
    sortOrder: { type: Number, default: 0 },
  },
  { versionKey: false },
)

export type CategoryDoc = InferSchemaType<typeof categorySchema>
export const Category = model('Category', categorySchema)

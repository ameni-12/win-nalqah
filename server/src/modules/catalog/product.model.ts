import { model, Schema, type InferSchemaType } from 'mongoose'
import { ratingSchema } from '../shared-schemas.ts'

export const PRODUCT_STATUSES = ['active', 'hidden'] as const

const variantSchema = new Schema({
  sku: { type: String, required: true },
  label: { type: String, required: true },
  /** e.g. { Size: "28 cm" }; empty for single-option products. */
  attributes: { type: Schema.Types.Mixed, default: {} },
  price: { type: Number, required: true, min: 0.01 },
  stock: { type: Number, required: true, min: 0, validate: Number.isInteger },
})

const productSchema = new Schema(
  {
    shopId: { type: Schema.Types.ObjectId, ref: 'Shop', required: true, index: true },
    categoryId: { type: Schema.Types.ObjectId, ref: 'Category', required: true, index: true },
    name: { type: String, required: true, trim: true, maxlength: 100 },
    slug: { type: String, required: true, unique: true },
    description: { type: String, default: '' },
    images: { type: [String], default: [] },
    /** Lowest variant price (denormalised for listing and sorting). */
    price: { type: Number, required: true, index: true },
    variants: { type: [variantSchema], validate: [(variants: unknown[]) => variants.length > 0, 'At least one variant is required.'] },
    madeToOrder: { type: Boolean, default: false },
    status: { type: String, enum: PRODUCT_STATUSES, default: 'active' },
    rating: { type: ratingSchema, default: () => ({}) },
    /** Normalised name + description + shop name for accent-insensitive search. */
    searchText: { type: String, select: false },
    deletedAt: { type: Date, default: null },
  },
  { versionKey: false, timestamps: true },
)
productSchema.index({ 'variants.sku': 1 }, { unique: true })

export type ProductDoc = InferSchemaType<typeof productSchema>
export const Product = model('Product', productSchema)

import { model, Schema, type InferSchemaType } from 'mongoose'
import { cancellationSchema, contactSnapshotSchema, historyEntrySchema, shopSnapshotSchema } from '../shared-schemas.ts'

/** Status machine: docs/ARCHITECTURE.md § Status machines. */
export const ORDER_STATUSES = ['pending', 'confirmed', 'preparing', 'ready_for_pickup', 'out_for_delivery', 'completed', 'rejected', 'cancelled'] as const

const orderItemSchema = new Schema(
  {
    productId: { type: Schema.Types.ObjectId, ref: 'Product', required: true },
    variantId: { type: Schema.Types.ObjectId, required: true },
    name: { type: String, required: true },
    variantLabel: { type: String, required: true },
    image: { type: String, default: null },
    price: { type: Number, required: true, min: 0 },
    quantity: { type: Number, required: true, min: 1 },
  },
  { _id: false },
)

const orderSchema = new Schema(
  {
    number: { type: String, required: true, unique: true },
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    shopId: { type: Schema.Types.ObjectId, ref: 'Shop', required: true, index: true },
    shop: { type: shopSnapshotSchema, required: true },
    items: { type: [orderItemSchema], validate: [(items: unknown[]) => items.length > 0, 'An order needs at least one item.'] },
    subtotal: { type: Number, required: true, min: 0 },
    deliveryFee: { type: Number, required: true, min: 0 },
    total: { type: Number, required: true, min: 0 },
    fulfilment: { type: String, enum: ['delivery', 'pickup'], required: true },
    payment: { type: String, enum: ['cash_on_delivery', 'pay_on_pickup', 'pay_in_store'], required: true },
    status: { type: String, enum: ORDER_STATUSES, required: true, index: true },
    history: [historyEntrySchema(ORDER_STATUSES)],
    contact: { type: contactSnapshotSchema, required: true },
    address: {
      type: new Schema({ street: String, city: String, governorate: String }, { _id: false }),
      default: null,
    },
    note: { type: String, default: null },
    cancellation: { type: cancellationSchema, default: undefined },
    rejectionReason: { type: String },
  },
  { versionKey: false, timestamps: true },
)
orderSchema.index({ shopId: 1, createdAt: -1 })

export type OrderDoc = InferSchemaType<typeof orderSchema>
export const Order = model('Order', orderSchema)

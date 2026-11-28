import { model, Schema, type InferSchemaType } from 'mongoose'
import { cancellationSchema, contactSnapshotSchema, historyEntrySchema, shopSnapshotSchema, slotSchema } from '../shared-schemas.ts'

/** Status machine: docs/ARCHITECTURE.md § Status machines. */
export const RESERVATION_STATUSES = ['requested', 'confirmed', 'rejected', 'alternative_proposed', 'cancelled', 'completed', 'no_show'] as const
/** Statuses whose party holds seats in `slot`; an open proposal holds seats in `proposedSlot`. */
export const SEAT_HOLDING_STATUSES = ['requested', 'confirmed', 'completed', 'no_show'] as const

const reservationSchema = new Schema(
  {
    number: { type: String, required: true, unique: true },
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    serviceId: { type: Schema.Types.ObjectId, ref: 'Service', required: true },
    shopId: { type: Schema.Types.ObjectId, ref: 'Shop', required: true, index: true },
    service: {
      type: new Schema({ name: String, durationMinutes: Number, price: { type: Number, default: null } }, { _id: false }),
      required: true,
    },
    shop: { type: shopSnapshotSchema, required: true },
    slot: { type: slotSchema, required: true },
    proposedSlot: { type: slotSchema, default: null },
    originalSlot: { type: slotSchema, default: null },
    partySize: { type: Number, required: true, min: 1 },
    total: { type: Number, default: null },
    status: { type: String, enum: RESERVATION_STATUSES, required: true },
    history: [historyEntrySchema(RESERVATION_STATUSES)],
    contact: { type: contactSnapshotSchema, required: true },
    note: { type: String, default: null },
    cancellation: { type: cancellationSchema, default: undefined },
    rejectionReason: { type: String },
  },
  { versionKey: false, timestamps: true },
)
reservationSchema.index({ serviceId: 1, 'slot.start': 1 })

export type ReservationDoc = InferSchemaType<typeof reservationSchema>
export const Reservation = model('Reservation', reservationSchema)

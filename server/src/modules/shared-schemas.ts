import { Schema } from 'mongoose'

/** Denormalised `{ average, count }`, recomputed from published reviews. */
export const ratingSchema = new Schema(
  { average: { type: Number, default: 0, min: 0, max: 5 }, count: { type: Number, default: 0, min: 0 } },
  { _id: false },
)

/** Local Tunisian time window, "YYYY-MM-DDTHH:mm". */
export const slotSchema = new Schema(
  { start: { type: String, required: true }, end: { type: String, required: true } },
  { _id: false },
)

export const contactSnapshotSchema = new Schema(
  { name: { type: String, required: true }, phone: { type: String, required: true } },
  { _id: false },
)

export const shopSnapshotSchema = new Schema(
  { name: { type: String, required: true }, slug: { type: String, required: true } },
  { _id: false },
)

export const cancellationSchema = new Schema(
  { by: { type: String, enum: ['customer', 'seller', 'admin'], required: true }, reason: { type: String, required: true } },
  { _id: false },
)

/** Status-change log entry, shared by orders and reservations. */
export const historyEntrySchema = (statuses: readonly string[]) =>
  new Schema(
    {
      status: { type: String, enum: statuses, required: true },
      at: { type: Date, required: true },
      by: { type: String, enum: ['customer', 'seller', 'admin', 'system'], required: true },
      note: { type: String },
    },
    { _id: false },
  )

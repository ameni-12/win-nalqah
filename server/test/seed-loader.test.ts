import bcrypt from 'bcryptjs'
import { describe, expect, it } from 'vitest'
import { Reservation } from '../src/modules/reservations/reservation.model.ts'
import { User } from '../src/modules/users/user.model.ts'
import { shiftDates } from '../src/seed/loader.ts'
import { DEMO_PASSWORD, manifest, useSeededDatabase } from './setup.ts'
import mongoose from 'mongoose'

describe('shiftDates', () => {
  it('moves instants and local slots by whole weeks, keeping weekdays', () => {
    const shifted = shiftDates({ createdAt: '2026-11-28T10:00:00.000Z', slot: { start: '2026-11-30T09:00', end: '2026-11-30T10:00' }, sku: 'ABC-1' }, 2)
    expect(shifted).toEqual({ createdAt: '2026-12-12T10:00:00.000Z', slot: { start: '2026-12-14T09:00', end: '2026-12-14T10:00' }, sku: 'ABC-1' })
    expect(new Date(`${shifted.slot.start}:00Z`).getUTCDay()).toBe(1)
  })

  it('leaves data untouched for a zero shift', () => {
    const value = { at: '2026-01-01T00:00:00Z' }
    expect(shiftDates(value, 0)).toBe(value)
  })
})

describe('loadSeedData', () => {
  useSeededDatabase()

  it('loads every collection with the manifest counts', async () => {
    for (const [name, count] of Object.entries(manifest.counts)) {
      expect(await mongoose.connection.collection(name).countDocuments(), name).toBe(count)
    }
  })

  it('stores ids as ObjectIds and dates as Dates', async () => {
    const reservation = await Reservation.findOne().lean()
    expect(reservation?.userId).toBeInstanceOf(mongoose.Types.ObjectId)
    expect(reservation?.createdAt).toBeInstanceOf(Date)
  })

  it('hashes the demo password and never returns the hash by default', async () => {
    const plain = await User.findOne({ email: 'amira@demo.example' }).lean()
    expect(plain).not.toHaveProperty('passwordHash')
    const withHash = await User.findOne({ email: 'amira@demo.example' }).select('+passwordHash').lean()
    expect(withHash?.passwordHash).toMatch(/^\$2[aby]\$10\$/)
    expect(await bcrypt.compare(DEMO_PASSWORD, withHash!.passwordHash)).toBe(true)
  })

  it('enforces the unique indexes', async () => {
    const amira = await User.findOne({ email: 'amira@demo.example' }).select('+passwordHash').lean()
    await expect(User.create({ ...amira, _id: undefined })).rejects.toThrow(/duplicate key/)
  })
})

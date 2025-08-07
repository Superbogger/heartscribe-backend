import mongoose from 'mongoose'
import { Types } from 'mongoose'

//for runtime validation and database behavior
const guestEntrySchema = new mongoose.Schema({
  guestUUID: { type: String, required: true },
  name: { type: String, required: true },
  comment: { type: String, required: true },
  date: { type: Date, required: true },
  imageUrl: { type: String },
  guestBookId: { type: mongoose.Schema.Types.ObjectId, ref: 'GuestBook', required: true }
  
}, { timestamps: true })

export const GuestEntry = mongoose.model('GuestEntry', guestEntrySchema)


//for compile-time type safety
export type IGuestEntry = {
  //mongodb ID
  guestUUID: string
  name: string
  comment: string
  date: Date
  imageUrl?: string
  guestBookId: Types.ObjectId
  createdAt?: Date
  updatedAt?: Date
}

  // OLD MOCK ENTRY
  //   {
  //     entryID: 1,
  //     guestUUID: 'uuid-abc123',
  //     name: 'Lara',
  //     comment: 'Congratulations! Wishing you a lifetime of joy and laughter.',
  //     date: '2024-05-01T12:00:00Z',
  //     guestBookId: 101,
  //   },
  
import mongoose from 'mongoose'
import { Types } from 'mongoose'

const userSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  guestbooksOwned: [{ type: mongoose.Schema.Types.ObjectId, ref: 'GuestBook' }]
})

export const User = mongoose.model('User', userSchema)


export interface IUser {
  // mongodb ID
  username: string
  password: string
  guestbooksOwned: Types.ObjectId[]
}


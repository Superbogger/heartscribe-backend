import mongoose, { Types, HydratedDocument } from 'mongoose'

// ✅ Generator function for default + fallback retries
function generatePublicId(): string {
  return `gb_${Math.random().toString(36).substring(2, 10)}`
}

const guestBookSchema = new mongoose.Schema({
  publicId: {
    type: String,
    required: true,
    unique: true,
    match: /^gb_[a-zA-Z0-9]+$/,
    default: generatePublicId  // ✅ this ensures required is satisfied before validation
  },
  title: { type: String, required: true },
  userID: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  createdAt: { type: Date, default: Date.now },
  isActive: { type: Boolean, default: true },
  headerText: { type: String, default: '' },
  footerText: { type: String, default: '' },
  imageUrl: { type: String },
  entries: [{ type: mongoose.Schema.Types.ObjectId, ref: 'GuestEntry' }]
})

// 🎯 Pre-validate hook to ensure uniqueness of `publicId`
guestBookSchema.pre('validate', async function (next) {
  const doc = this as HydratedDocument<IGuestBook>
  if (!doc.isNew) return next()


  let attempts = 0
  const maxAttempts = 5

  while (attempts < maxAttempts) {
    const existing = await mongoose.models.GuestBook.findOne({ publicId: doc.publicId })
    if (!existing) return next() // current value is unique

    // Conflict — generate new candidate
    doc.publicId = generatePublicId()
    attempts++
  }

  return next(new Error('❌ Failed to generate unique publicId after 5 attempts'))
})


export const GuestBook = mongoose.model('GuestBook', guestBookSchema)





export interface IGuestBook {
  // mongodb ID
  publicId: string; // externally exposed, unguessable
  title: string;
  userID: Types.ObjectId;
  createdAt: Date;
  isActive: boolean;


  // additional fields
  headerText: string
  footerText: string
  imageUrl?: string //use default image if non set
  entries: Types.ObjectId[] 
}

import mongoose from 'mongoose'
import bcrypt from 'bcryptjs'

const userSchema = new mongoose.Schema({
  fullName: { type: String, required: true, trim: true },
  email:    { type: String, required: true, unique: true, lowercase: true },
  passwordHash: { type: String, required: true },
  role:     { type: String, enum: ['food_lover', 'chef', 'admin'], default: 'food_lover' },
  bio:      { type: String, default: '' },
  profileImage: { type: String, default: '' },
  speciality:   { type: String, default: '' },
  socialLinks: {
    instagram: { type: String, default: '' },
    twitter:   { type: String, default: '' },
    website:   { type: String, default: '' }
  },
  isApproved: { type: Boolean, default: true }
}, { timestamps: true })

userSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.passwordHash)
}

userSchema.pre('save', async function (next) {
  if (!this.isModified('passwordHash')) return next()
  const salt = await bcrypt.genSalt(10)
  this.passwordHash = await bcrypt.hash(this.passwordHash, salt)
  next()
})

const User = mongoose.model('User', userSchema)
export default User

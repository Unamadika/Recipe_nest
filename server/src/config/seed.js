import mongoose from 'mongoose'
import dotenv from 'dotenv'
dotenv.config()

import User from '../models/User.js'

await mongoose.connect(process.env.MONGODB_URI)

// Clear only users (optional: remove this line if you don’t want deletion)
await User.deleteMany()

// Plain password (will be hashed by your model hook)
const plainPassword = 'password123'

// Create only admin
await User.create({
  fullName: 'Admin User',
  email: 'admin@recipenest.com',
  passwordHash: plainPassword,
  role: 'admin',
  isApproved: true
})

console.log('✅ Admin created: admin@recipenest.com — password: password123')

await mongoose.disconnect()
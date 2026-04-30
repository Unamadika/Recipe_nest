import mongoose from 'mongoose'

const specialitySchema = new mongoose.Schema({
  name: { type: String, required: true, unique: true, trim: true },
  icon: { type: String, default: '👨‍🍳' }
}, { timestamps: true })

const Speciality = mongoose.model('Speciality', specialitySchema)
export default Speciality

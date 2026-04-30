import mongoose from 'mongoose'
import dotenv from 'dotenv'

dotenv.config()

const dropDatabase = async () => {
  try {
    console.log('Connecting to MongoDB...')
    await mongoose.connect(process.env.MONGODB_URI)
    
    console.log(`Connected: ${mongoose.connection.host}`)
    console.log(`Database: ${mongoose.connection.name}`)
    
    // Drop the entire database
    await mongoose.connection.dropDatabase()
    console.log('✅ Database dropped successfully!')
    
    await mongoose.disconnect()
    console.log('Disconnected from MongoDB')
    process.exit(0)
  } catch (error) {
    console.error('❌ Error dropping database:', error.message)
    process.exit(1)
  }
}

dropDatabase()

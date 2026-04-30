import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import connectDB from './config/db.js'
import authRoutes from './routes/auth.js'
import recipeRoutes from './routes/recipes.js'
import chefRoutes from './routes/chefs.js'
import adminRoutes from './routes/admin.js'
import specialityRoutes from './routes/specialities.js'

dotenv.config()
connectDB()

const app = express()

app.use(cors({ origin: process.env.CLIENT_URL, credentials: true }))
app.use(express.json())
app.use('/uploads', express.static('uploads'))

app.use('/api/auth', authRoutes)
app.use('/api/recipes', recipeRoutes)
app.use('/api/chefs', chefRoutes)
app.use('/api/admin', adminRoutes)
app.use('/api/specialities', specialityRoutes)

app.use((err, req, res, next) => {
  console.error(err.stack)
  res.status(500).json({ error: 'Internal server error' })
})

const PORT = process.env.PORT || 8000
app.listen(PORT, () => console.log(`🚀 Server running on http://localhost:${PORT}`))

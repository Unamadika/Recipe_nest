import express from 'express'
import Speciality from '../models/Speciality.js'

const router = express.Router()

router.get('/', async (req, res) => {
  try {
    const specialities = await Speciality.find().sort({ name: 1 })
    res.json(specialities)
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch specialities' })
  }
})

export default router

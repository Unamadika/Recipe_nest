import express from 'express'
import { getChefs, getChefById } from '../controllers/chefController.js'
const router = express.Router()
router.get('/', getChefs)
router.get('/:id', getChefById)
export default router

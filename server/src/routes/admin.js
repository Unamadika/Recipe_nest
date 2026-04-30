import express from 'express'
import { getStats, getAllUsers, updateUserRole, deleteUser, getAllRecipes, getCategories, createCategory, deleteCategory, deleteReview } from '../controllers/adminController.js'
import { protect, requireRole } from '../middleware/auth.js'

const router = express.Router()
router.use(protect, requireRole('admin'))
router.get('/stats', getStats)
router.get('/users', getAllUsers)
router.put('/users/:id/role', updateUserRole)
router.delete('/users/:id', deleteUser)
router.get('/recipes', getAllRecipes)
router.get('/categories', getCategories)
router.post('/categories', createCategory)
router.delete('/categories/:id', deleteCategory)
router.delete('/recipes/:recipeId/reviews/:reviewId', deleteReview)
export default router

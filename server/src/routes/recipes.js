import express from 'express'
import { getRecipes, getRecipeById, createRecipe, updateRecipe, deleteRecipe, addReview, toggleBookmark, getMyBookmarks, getChefRecipes, getCategories } from '../controllers/recipeController.js'
import { protect, requireRole } from '../middleware/auth.js'
import { upload } from '../middleware/upload.js'

const router = express.Router()
router.get('/', getRecipes)
router.get('/categories', getCategories)
router.get('/my', protect, getChefRecipes)
router.get('/bookmarks', protect, getMyBookmarks)
router.get('/:id', getRecipeById)
router.post('/', protect, requireRole('chef', 'admin'), upload.single('image'), createRecipe)
router.put('/:id', protect, upload.single('image'), updateRecipe)
router.delete('/:id', protect, deleteRecipe)
router.post('/:id/reviews', protect, addReview)
router.post('/:id/bookmark', protect, toggleBookmark)
export default router

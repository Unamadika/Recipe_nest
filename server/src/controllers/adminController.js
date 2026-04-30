import User from '../models/User.js'
import Recipe from '../models/Recipe.js'
import Category from '../models/Category.js'

export const getStats = async (req, res) => {
  try {
    const [totalUsers, totalChefs, totalRecipes, totalCategories] = await Promise.all([
      User.countDocuments({ role: 'food_lover' }),
      User.countDocuments({ role: 'chef' }),
      Recipe.countDocuments(),
      Category.countDocuments()
    ])
    const recentRecipes = await Recipe.find().populate('chef', 'fullName').sort({ createdAt: -1 }).limit(5)
    res.json({ totalUsers, totalChefs, totalRecipes, totalCategories, recentRecipes })
  } catch (err) { res.status(500).json({ error: err.message }) }
}

export const getAllUsers = async (req, res) => {
  try {
    const users = await User.find().select('-passwordHash').sort({ createdAt: -1 })
    res.json(users)
  } catch (err) { res.status(500).json({ error: err.message }) }
}

export const updateUserRole = async (req, res) => {
  try {
    const { role } = req.body
    if (!['food_lover','chef','admin'].includes(role))
      return res.status(400).json({ error: 'Invalid role' })
    const user = await User.findByIdAndUpdate(req.params.id, { role }, { new: true }).select('-passwordHash')
    if (!user) return res.status(404).json({ error: 'User not found' })
    res.json(user)
  } catch (err) { res.status(500).json({ error: err.message }) }
}

export const deleteUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id)
    if (!user) return res.status(404).json({ error: 'User not found' })
    await Recipe.deleteMany({ chef: user._id })
    await user.deleteOne()
    res.json({ message: 'User deleted' })
  } catch (err) { res.status(500).json({ error: err.message }) }
}

export const getAllRecipes = async (req, res) => {
  try {
    const recipes = await Recipe.find().populate('chef', 'fullName').populate('category', 'name').sort({ createdAt: -1 })
    res.json(recipes)
  } catch (err) { res.status(500).json({ error: err.message }) }
}

export const getCategories = async (req, res) => {
  try { res.json(await Category.find().sort({ name: 1 })) }
  catch (err) { res.status(500).json({ error: err.message }) }
}

export const createCategory = async (req, res) => {
  try {
    const { name, icon } = req.body
    if (!name) return res.status(400).json({ error: 'Name is required' })
    const cat = await Category.create({ name, icon })
    res.status(201).json(cat)
  } catch (err) { res.status(500).json({ error: err.message }) }
}

export const deleteCategory = async (req, res) => {
  try {
    await Category.findByIdAndDelete(req.params.id)
    res.json({ message: 'Category deleted' })
  } catch (err) { res.status(500).json({ error: err.message }) }
}

export const deleteReview = async (req, res) => {
  try {
    const { recipeId, reviewId } = req.params
    const recipe = await Recipe.findById(recipeId)
    if (!recipe) return res.status(404).json({ error: 'Recipe not found' })
    recipe.reviews = recipe.reviews.filter(r => r._id.toString() !== reviewId)
    recipe.calcAverageRating()
    await recipe.save()
    res.json({ message: 'Review deleted' })
  } catch (err) { res.status(500).json({ error: err.message }) }
}

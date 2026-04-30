import Recipe from '../models/Recipe.js'
import Bookmark from '../models/Bookmark.js'
import Category from '../models/Category.js'

export const getRecipes = async (req, res) => {
  try {
    const { search, category, sort = 'newest', page = 1, limit = 12 } = req.query
    const query = { isPublished: true }
    if (search) query.title = { $regex: search, $options: 'i' }
    if (category) query.category = category

    const sortMap = { newest: { createdAt: -1 }, oldest: { createdAt: 1 }, rating: { averageRating: -1 }, cookTime: { cookingTime: 1 } }
    const sortOpt = sortMap[sort] || { createdAt: -1 }

    const skip = (page - 1) * limit
    const [recipes, total] = await Promise.all([
      Recipe.find(query).populate('chef', 'fullName profileImage speciality')
        .populate('category', 'name icon').sort(sortOpt).skip(skip).limit(Number(limit)),
      Recipe.countDocuments(query)
    ])
    res.json({ recipes, total, pages: Math.ceil(total / limit), page: Number(page) })
  } catch (err) { res.status(500).json({ error: err.message }) }
}

export const getRecipeById = async (req, res) => {
  try {
    const recipe = await Recipe.findById(req.params.id)
      .populate('chef', 'fullName profileImage speciality bio')
      .populate('category', 'name icon')
      .populate('reviews.user', 'fullName profileImage')
    if (!recipe) return res.status(404).json({ error: 'Recipe not found' })
    recipe.totalViews += 1
    await recipe.save()
    res.json(recipe)
  } catch (err) { res.status(500).json({ error: err.message }) }
}

export const createRecipe = async (req, res) => {
  try {
    const { title, description, ingredients, instructions, cookingTime, servingSize, category } = req.body
    if (!title || !description || !instructions || !cookingTime || !servingSize || !category)
      return res.status(400).json({ error: 'All fields are required' })

    const parsedIngredients = typeof ingredients === 'string' ? JSON.parse(ingredients) : ingredients
    const imageUrl = req.file ? `/uploads/${req.file.filename}` : ''

    const recipe = await Recipe.create({
      title, description, ingredients: parsedIngredients,
      instructions, cookingTime, servingSize, category,
      imageUrl, chef: req.user._id
    })
    await recipe.populate('category', 'name icon')
    res.status(201).json(recipe)
  } catch (err) { res.status(500).json({ error: err.message }) }
}

export const updateRecipe = async (req, res) => {
  try {
    const recipe = await Recipe.findById(req.params.id)
    if (!recipe) return res.status(404).json({ error: 'Recipe not found' })
    if (recipe.chef.toString() !== req.user._id.toString() && req.user.role !== 'admin')
      return res.status(403).json({ error: 'Not authorized' })

    const fields = ['title','description','instructions','cookingTime','servingSize','category','isPublished']
    fields.forEach(f => { if (req.body[f] !== undefined) recipe[f] = req.body[f] })
    if (req.body.ingredients) {
      recipe.ingredients = typeof req.body.ingredients === 'string'
        ? JSON.parse(req.body.ingredients) : req.body.ingredients
    }
    if (req.file) recipe.imageUrl = `/uploads/${req.file.filename}`
    await recipe.save()
    res.json(recipe)
  } catch (err) { res.status(500).json({ error: err.message }) }
}

export const deleteRecipe = async (req, res) => {
  try {
    const recipe = await Recipe.findById(req.params.id)
    if (!recipe) return res.status(404).json({ error: 'Recipe not found' })
    if (recipe.chef.toString() !== req.user._id.toString() && req.user.role !== 'admin')
      return res.status(403).json({ error: 'Not authorized' })
    await recipe.deleteOne()
    res.json({ message: 'Recipe deleted' })
  } catch (err) { res.status(500).json({ error: err.message }) }
}

export const addReview = async (req, res) => {
  try {
    const { rating, comment } = req.body
    const recipe = await Recipe.findById(req.params.id)
    if (!recipe) return res.status(404).json({ error: 'Recipe not found' })

    const already = recipe.reviews.find(r => r.user.toString() === req.user._id.toString())
    if (already) return res.status(400).json({ error: 'Already reviewed' })

    recipe.reviews.push({ user: req.user._id, rating: Number(rating), comment })
    recipe.calcAverageRating()
    await recipe.save()
    await recipe.populate('reviews.user', 'fullName profileImage')
    res.status(201).json(recipe.reviews)
  } catch (err) { res.status(500).json({ error: err.message }) }
}

export const toggleBookmark = async (req, res) => {
  try {
    const existing = await Bookmark.findOne({ user: req.user._id, recipe: req.params.id })
    if (existing) {
      await existing.deleteOne()
      return res.json({ bookmarked: false })
    }
    await Bookmark.create({ user: req.user._id, recipe: req.params.id })
    res.json({ bookmarked: true })
  } catch (err) { res.status(500).json({ error: err.message }) }
}

export const getMyBookmarks = async (req, res) => {
  try {
    const bookmarks = await Bookmark.find({ user: req.user._id })
      .populate({ path: 'recipe', populate: [{ path: 'chef', select: 'fullName profileImage' }, { path: 'category', select: 'name icon' }] })
    res.json(bookmarks.map(b => b.recipe).filter(Boolean))
  } catch (err) { res.status(500).json({ error: err.message }) }
}

export const getChefRecipes = async (req, res) => {
  try {
    const recipes = await Recipe.find({ chef: req.user._id })
      .populate('category', 'name icon').sort({ createdAt: -1 })
    res.json(recipes)
  } catch (err) { res.status(500).json({ error: err.message }) }
}

export const getCategories = async (req, res) => {
  try {
    res.json(await Category.find().sort({ name: 1 }))
  } catch (err) { res.status(500).json({ error: err.message }) }
}

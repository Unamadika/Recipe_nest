import User from '../models/User.js'
import Recipe from '../models/Recipe.js'

export const getChefs = async (req, res) => {
  try {
    const { search, speciality } = req.query
    const query = { role: 'chef', isApproved: true }
    if (search) query.fullName = { $regex: search, $options: 'i' }
    if (speciality) query.speciality = { $regex: speciality, $options: 'i' }
    const chefs = await User.find(query).select('-passwordHash')
    const chefsWithCount = await Promise.all(chefs.map(async chef => {
      const count = await Recipe.countDocuments({ chef: chef._id, isPublished: true })
      return { ...chef.toObject(), recipeCount: count }
    }))
    res.json(chefsWithCount)
  } catch (err) { res.status(500).json({ error: err.message }) }
}

export const getChefById = async (req, res) => {
  try {
    const chef = await User.findOne({ _id: req.params.id, role: 'chef' }).select('-passwordHash')
    if (!chef) return res.status(404).json({ error: 'Chef not found' })
    const recipes = await Recipe.find({ chef: chef._id, isPublished: true })
      .populate('category', 'name icon').sort({ createdAt: -1 })
    res.json({ chef, recipes })
  } catch (err) { res.status(500).json({ error: err.message }) }
}

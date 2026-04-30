import mongoose from 'mongoose'

const reviewSchema = new mongoose.Schema({
  user:    { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  rating:  { type: Number, required: true, min: 1, max: 5 },
  comment: { type: String, default: '' }
}, { timestamps: true })

const recipeSchema = new mongoose.Schema({
  title:        { type: String, required: true, trim: true },
  description:  { type: String, required: true },
  ingredients:  [{ type: String, required: true }],
  instructions: { type: String, required: true },
  cookingTime:  { type: Number, required: true },
  servingSize:  { type: Number, required: true },
  imageUrl:     { type: String, default: '' },
  chef:         { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  category:     { type: mongoose.Schema.Types.ObjectId, ref: 'Category', required: true },
  reviews:      [reviewSchema],
  averageRating:{ type: Number, default: 0 },
  totalViews:   { type: Number, default: 0 },
  isPublished:  { type: Boolean, default: true }
}, { timestamps: true })

recipeSchema.methods.calcAverageRating = function () {
  if (this.reviews.length === 0) { this.averageRating = 0; return }
  const sum = this.reviews.reduce((acc, r) => acc + r.rating, 0)
  this.averageRating = Math.round((sum / this.reviews.length) * 10) / 10
}

const Recipe = mongoose.model('Recipe', recipeSchema)
export default Recipe

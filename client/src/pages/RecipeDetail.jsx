import { useState, useEffect } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import api from '../api/axios.js'
import { useAuth } from '../context/AuthContext.jsx'
import StarRating from '../components/StarRating.jsx'

export default function RecipeDetail() {
  const { id } = useParams()
  const { user } = useAuth()
  const navigate = useNavigate()
  const [recipe, setRecipe] = useState(null)
  const [loading, setLoading] = useState(true)
  const [bookmarked, setBookmarked] = useState(false)
  const [reviewForm, setReviewForm] = useState({ rating: 0, comment: '' })
  const [submitting, setSubmitting] = useState(false)
  const [reviewError, setReviewError] = useState('')

  useEffect(() => {
    api.get(`/recipes/${id}`).then(({ data }) => { setRecipe(data); setLoading(false) }).catch(() => setLoading(false))
  }, [id])

  const handleBookmark = async () => {
    if (!user) return
    try {
      const { data } = await api.post(`/recipes/${id}/bookmark`)
      setBookmarked(data.bookmarked)
    } catch {}
  }

  const handleReview = async (e) => {
    e.preventDefault()
    if (!reviewForm.rating) return setReviewError('Please select a rating')
    setSubmitting(true)
    setReviewError('')
    try {
      const { data } = await api.post(`/recipes/${id}/reviews`, reviewForm)
      setRecipe(prev => ({ ...prev, reviews: data }))
      setReviewForm({ rating: 0, comment: '' })
    } catch (err) {
      setReviewError(err.response?.data?.error || 'Failed to submit review')
    } finally { setSubmitting(false) }
  }

  if (loading) return (
    <div className="max-w-4xl mx-auto px-4 py-12 animate-pulse">
      <div className="h-64 bg-gray-200 rounded-2xl mb-8" />
      <div className="space-y-3"><div className="h-8 bg-gray-200 rounded w-2/3" /><div className="h-4 bg-gray-200 rounded w-full" /></div>
    </div>
  )

  if (!recipe) return <div className="text-center py-20 text-gray-400"><div className="text-6xl mb-4">😕</div><p>Recipe not found.</p></div>

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      {/* Header image */}
      <div className="relative rounded-2xl overflow-hidden h-72 md:h-96 bg-gray-100 mb-8">
        {recipe.imageUrl ? (
          <img src={recipe.imageUrl} alt={recipe.title} className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-8xl bg-gradient-to-br from-green-50 to-green-100">🍽️</div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
        <div className="absolute bottom-6 left-6 text-white">
          {recipe.category && <span className="badge bg-white/20 text-white mb-2">{recipe.category.icon} {recipe.category.name}</span>}
          <h1 className="text-3xl font-bold">{recipe.title}</h1>
        </div>
        <button onClick={() => user ? handleBookmark() : navigate('/login')} className="absolute top-4 right-4 w-10 h-10 rounded-full bg-white/90 flex items-center justify-center shadow hover:bg-white transition" title={user ? 'Bookmark' : 'Sign in to bookmark'}>
          <span className="text-lg">{bookmarked ? '🔖' : '📄'}</span>
        </button>
      </div>

      <div className="grid md:grid-cols-3 gap-8">
        {/* Main content */}
        <div className="md:col-span-2 space-y-8">
          {/* Stats */}
          <div className="flex flex-wrap gap-4">
            <div className="flex items-center gap-2 bg-yellow-50 px-4 py-2 rounded-xl"><span>⭐</span><span className="font-semibold">{recipe.averageRating > 0 ? recipe.averageRating : 'New'}</span><span className="text-gray-500 text-sm">({recipe.reviews?.length} reviews)</span></div>
            <div className="flex items-center gap-2 bg-blue-50 px-4 py-2 rounded-xl"><span>⏱</span><span className="font-semibold">{recipe.cookingTime} min</span></div>
            <div className="flex items-center gap-2 bg-green-50 px-4 py-2 rounded-xl"><span>👥</span><span className="font-semibold">{recipe.servingSize} servings</span></div>
            <div className="flex items-center gap-2 bg-purple-50 px-4 py-2 rounded-xl"><span>👁</span><span className="font-semibold">{recipe.totalViews} views</span></div>
          </div>

          <p className="text-gray-600 leading-relaxed">{recipe.description}</p>

          {/* Ingredients */}
          <div>
            <h2 className="text-xl font-bold text-gray-900 mb-4">Ingredients</h2>
            <ul className="space-y-2">
              {recipe.ingredients?.map((ing, i) => (
                <li key={i} className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                  <span className="w-6 h-6 rounded-full bg-primary-100 text-primary-700 flex items-center justify-center text-xs font-bold">{i + 1}</span>
                  <span className="text-gray-700">{ing}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Instructions */}
          <div>
            <h2 className="text-xl font-bold text-gray-900 mb-4">Instructions</h2>
            <div className="prose prose-gray max-w-none">
              {recipe.instructions?.split('\n').map((step, i) => step.trim() && (
                <p key={i} className="text-gray-700 mb-3 leading-relaxed">{step}</p>
              ))}
            </div>
          </div>

          {/* Reviews */}
          <div>
            <h2 className="text-xl font-bold text-gray-900 mb-4">Reviews ({recipe.reviews?.length})</h2>
            {user ? (
              <form onSubmit={handleReview} className="card p-4 mb-6 space-y-3">
                <p className="font-medium text-gray-700">Leave a review</p>
                {reviewError && <p className="text-red-500 text-sm">{reviewError}</p>}
                <StarRating value={reviewForm.rating} onChange={r => setReviewForm(f => ({ ...f, rating: r }))} />
                <textarea value={reviewForm.comment} onChange={e => setReviewForm(f => ({ ...f, comment: e.target.value }))}
                  className="input resize-none h-20" placeholder="Share your experience..." />
                <button type="submit" disabled={submitting} className="btn-primary">{submitting ? 'Submitting...' : 'Submit Review'}</button>
              </form>
            ) : (
              <div className="card p-5 mb-6 text-center bg-gray-50 border-dashed border-2 border-gray-200">
                <p className="text-gray-600 font-medium mb-1">Want to leave a review?</p>
                <p className="text-sm text-gray-500 mb-3">Sign in to rate and share your experience with this recipe.</p>
                <Link to="/login" className="btn-primary inline-block text-sm">Sign In to Review</Link>
              </div>
            )}
            <div className="space-y-4">
              {recipe.reviews?.map(r => (
                <div key={r._id} className="card p-4">
                  <div className="flex items-center gap-3 mb-2">
                    <div className="w-8 h-8 rounded-full bg-primary-100 flex items-center justify-center font-bold text-primary-600 text-sm">
                      {r.user?.fullName?.[0]}
                    </div>
                    <div>
                      <p className="font-medium text-sm text-gray-900">{r.user?.fullName}</p>
                      <StarRating value={r.rating} readonly size="sm" />
                    </div>
                  </div>
                  {r.comment && <p className="text-gray-600 text-sm">{r.comment}</p>}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Sidebar: Chef info */}
        <div>
          <div className="card p-5 sticky top-24">
            <h3 className="font-bold text-gray-900 mb-4">About the Chef</h3>
            <Link to={`/chefs/${recipe.chef?._id}`} className="flex items-center gap-3 mb-3 hover:opacity-80 transition">
              <div className="w-14 h-14 rounded-full overflow-hidden bg-primary-100">
                {recipe.chef?.profileImage ? (
                  <img src={recipe.chef.profileImage} alt="" className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-xl font-bold text-primary-600">
                    {recipe.chef?.fullName?.[0]}
                  </div>
                )}
              </div>
              <div>
                <p className="font-semibold text-gray-900">{recipe.chef?.fullName}</p>
                {recipe.chef?.speciality && <span className="badge bg-primary-50 text-primary-700">{recipe.chef.speciality}</span>}
              </div>
            </Link>
            {recipe.chef?.bio && <p className="text-sm text-gray-500 mt-2">{recipe.chef.bio}</p>}
            <Link to={`/chefs/${recipe.chef?._id}`} className="btn-secondary w-full text-center text-sm mt-4 block">View Profile</Link>
          </div>
        </div>
      </div>
    </div>
  )
}

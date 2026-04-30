import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import api from '../api/axios.js'
import RecipeCard from '../components/RecipeCard.jsx'

export default function ChefProfile() {
  const { id } = useParams()
  const [chef, setChef] = useState(null)
  const [recipes, setRecipes] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get(`/chefs/${id}`)
      .then(({ data }) => { setChef(data.chef); setRecipes(data.recipes) })
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [id])

  if (loading) return (
    <div className="max-w-5xl mx-auto px-4 py-12 animate-pulse">
      <div className="flex gap-6 mb-10">
        <div className="w-28 h-28 rounded-full bg-gray-200 shrink-0" />
        <div className="flex-1 space-y-3 pt-2">
          <div className="h-6 bg-gray-200 rounded w-1/3" />
          <div className="h-4 bg-gray-200 rounded w-1/2" />
          <div className="h-4 bg-gray-200 rounded w-full" />
        </div>
      </div>
    </div>
  )

  if (!chef) return (
    <div className="text-center py-20 text-gray-400">
      <div className="text-6xl mb-4">😕</div>
      <p>Chef not found.</p>
    </div>
  )

  return (
    <div className="max-w-5xl mx-auto px-4 py-10">
      {/* Chef header */}
      <div className="card p-8 mb-8">
        <div className="flex flex-col sm:flex-row gap-6 items-start sm:items-center">
          <div className="w-28 h-28 rounded-full overflow-hidden bg-primary-100 shrink-0 ring-4 ring-primary-50">
            {chef.profileImage ? (
              <img src={chef.profileImage} alt={chef.fullName} className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-4xl font-bold text-primary-600">
                {chef.fullName?.[0]}
              </div>
            )}
          </div>
          <div className="flex-1">
            <h1 className="text-2xl font-bold text-gray-900">{chef.fullName}</h1>
            {chef.speciality && (
              <span className="badge bg-primary-50 text-primary-700 mt-1">{chef.speciality} Cuisine</span>
            )}
            {chef.bio && <p className="text-gray-600 mt-3 leading-relaxed">{chef.bio}</p>}
            <div className="flex gap-6 mt-4 text-sm text-gray-500">
              <span className="font-semibold text-gray-900">{recipes.length} <span className="font-normal">recipes</span></span>
              {chef.socialLinks?.instagram && (
                <a href={chef.socialLinks.instagram} target="_blank" rel="noopener noreferrer"
                  className="text-pink-500 hover:underline">Instagram</a>
              )}
              {chef.socialLinks?.website && (
                <a href={chef.socialLinks.website} target="_blank" rel="noopener noreferrer"
                  className="text-primary-600 hover:underline">Website</a>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Recipes */}
      <h2 className="text-xl font-bold text-gray-900 mb-5">Recipes by {chef.fullName}</h2>
      {recipes.length === 0 ? (
        <div className="text-center py-16 text-gray-400">
          <div className="text-5xl mb-3">📭</div>
          <p>No recipes published yet.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {recipes.map(r => <RecipeCard key={r._id} recipe={{ ...r, chef }} />)}
        </div>
      )}
    </div>
  )
}

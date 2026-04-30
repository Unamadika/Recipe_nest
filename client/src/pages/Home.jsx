import { useState, useEffect, useCallback } from 'react'
import api from '../api/axios.js'
import RecipeCard from '../components/RecipeCard.jsx'

export default function Home() {
  const [recipes, setRecipes] = useState([])
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('')
  const [sort, setSort] = useState('newest')
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)

  const fetchRecipes = useCallback(async () => {
    setLoading(true)
    try {
      const params = { page, limit: 12, sort }
      if (search) params.search = search
      if (selectedCategory) params.category = selectedCategory
      const { data } = await api.get('/recipes', { params })
      setRecipes(data.recipes)
      setTotalPages(data.pages)
    } catch (err) { console.error(err) }
    finally { setLoading(false) }
  }, [page, sort, search, selectedCategory])

  useEffect(() => { fetchRecipes() }, [fetchRecipes])

  useEffect(() => {
    api.get('/recipes/categories').then(({ data }) => setCategories(data)).catch(() => {})
  }, [])

  const handleSearch = (e) => { e.preventDefault(); setPage(1); fetchRecipes() }

  return (
    <div className="min-h-screen">
      {/* Hero */}
      <section className="bg-gradient-to-br from-primary-700 via-primary-600 to-green-500 text-white py-20 px-4">
        <div className="max-w-3xl mx-auto text-center">
          <h1 className="text-4xl md:text-5xl font-bold mb-4">Find Your Next Favorite Meal</h1>
          <p className="text-primary-100 text-lg mb-8">Discover thousands of recipes curated by professional chefs</p>
          <form onSubmit={handleSearch} className="flex gap-2 max-w-xl mx-auto">
            <input
              value={search} onChange={e => setSearch(e.target.value)}
              placeholder="Search recipes, ingredients..."
              className="flex-1 px-5 py-3 rounded-xl text-gray-900 focus:outline-none focus:ring-2 focus:ring-white shadow-lg"
            />
            <button type="submit" className="bg-white text-primary-700 font-semibold px-6 py-3 rounded-xl hover:bg-primary-50 transition shadow-lg">Search</button>
          </form>
        </div>
      </section>

      {/* Categories */}
      {categories.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 py-8">
          <div className="flex gap-2 flex-wrap">
            <button onClick={() => { setSelectedCategory(''); setPage(1) }}
              className={`px-4 py-2 rounded-full text-sm font-medium border transition ${!selectedCategory ? 'bg-primary-600 text-white border-primary-600' : 'bg-white text-gray-600 border-gray-200 hover:border-primary-300'}`}>
              All
            </button>
            {categories.map(cat => (
              <button key={cat._id} onClick={() => { setSelectedCategory(cat._id); setPage(1) }}
                className={`px-4 py-2 rounded-full text-sm font-medium border transition ${selectedCategory === cat._id ? 'bg-primary-600 text-white border-primary-600' : 'bg-white text-gray-600 border-gray-200 hover:border-primary-300'}`}>
                {cat.icon} {cat.name}
              </button>
            ))}
          </div>
        </section>
      )}

      {/* Recipes grid */}
      <section className="max-w-7xl mx-auto px-4 pb-16">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-gray-900">{selectedCategory ? 'Filtered Recipes' : 'Trending Recipes'}</h2>
          <select value={sort} onChange={e => { setSort(e.target.value); setPage(1) }}
            className="text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500">
            <option value="newest">Newest</option>
            <option value="rating">Top Rated</option>
            <option value="cookTime">Quickest</option>
          </select>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {[...Array(8)].map((_, i) => (
              <div key={i} className="card animate-pulse">
                <div className="h-48 bg-gray-200" />
                <div className="p-4 space-y-2">
                  <div className="h-4 bg-gray-200 rounded w-3/4" />
                  <div className="h-3 bg-gray-200 rounded w-full" />
                  <div className="h-3 bg-gray-200 rounded w-2/3" />
                </div>
              </div>
            ))}
          </div>
        ) : recipes.length === 0 ? (
          <div className="text-center py-20 text-gray-400">
            <div className="text-6xl mb-4">🍽️</div>
            <p className="text-lg">No recipes found. Try a different search.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {recipes.map(r => <RecipeCard key={r._id} recipe={r} />)}
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex justify-center gap-2 mt-10">
            {[...Array(totalPages)].map((_, i) => (
              <button key={i} onClick={() => setPage(i + 1)}
                className={`w-10 h-10 rounded-lg text-sm font-medium transition ${page === i + 1 ? 'bg-primary-600 text-white' : 'bg-white text-gray-600 border border-gray-200 hover:border-primary-300'}`}>
                {i + 1}
              </button>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}

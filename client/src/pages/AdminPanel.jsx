import { useState, useEffect } from 'react'
import api from '../api/axios.js'

export default function AdminPanel() {
  const [tab, setTab] = useState('overview')
  const [stats, setStats] = useState(null)
  const [users, setUsers] = useState([])
  const [recipes, setRecipes] = useState([])
  const [categories, setCategories] = useState([])
  const [newCat, setNewCat] = useState({ name: '', icon: '🍽️' })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([
      api.get('/admin/stats'),
      api.get('/admin/users'),
      api.get('/admin/recipes'),
      api.get('/admin/categories')
    ]).then(([s, u, r, c]) => {
      setStats(s.data); setUsers(u.data); setRecipes(r.data); setCategories(c.data)
    }).finally(() => setLoading(false))
  }, [])

  const updateRole = async (userId, role) => {
    try {
      const { data } = await api.put(`/admin/users/${userId}/role`, { role })
      setUsers(us => us.map(u => u._id === userId ? data : u))
    } catch {}
  }

  const deleteUser = async (id) => {
    if (!confirm('Delete this user and all their recipes?')) return
    try {
      await api.delete(`/admin/users/${id}`)
      setUsers(us => us.filter(u => u._id !== id))
    } catch {}
  }

  const deleteRecipe = async (id) => {
    if (!confirm('Delete this recipe?')) return
    try {
      await api.delete(`/recipes/${id}`)
      setRecipes(rs => rs.filter(r => r._id !== id))
    } catch {}
  }

  const addCategory = async (e) => {
    e.preventDefault()
    try {
      const { data } = await api.post('/admin/categories', newCat)
      setCategories(cs => [...cs, data])
      setNewCat({ name: '', icon: '🍽️' })
    } catch {}
  }

  const deleteCategory = async (id) => {
    try {
      await api.delete(`/admin/categories/${id}`)
      setCategories(cs => cs.filter(c => c._id !== id))
    } catch {}
  }

  const roleColors = { admin: 'bg-purple-100 text-purple-700', chef: 'bg-primary-100 text-primary-700', food_lover: 'bg-gray-100 text-gray-600' }

  const tabs = [
    { key: 'overview', label: '📊 Overview' },
    { key: 'users', label: '👥 Users' },
    { key: 'recipes', label: '📋 Recipes' },
    { key: 'categories', label: '🏷️ Categories' },
  ]

  if (loading) return <div className="flex justify-center items-center h-64 text-gray-400">Loading admin panel...</div>

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Admin Panel</h1>
        <p className="text-gray-500 text-sm mt-1">Manage platform content, users, and settings</p>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-gray-100 p-1 rounded-xl w-fit mb-8 flex-wrap">
        {tabs.map(t => (
          <button key={t.key} onClick={() => setTab(t.key)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition ${tab === t.key ? 'bg-white shadow text-gray-900' : 'text-gray-500 hover:text-gray-700'}`}>
            {t.label}
          </button>
        ))}
      </div>

      {/* Overview */}
      {tab === 'overview' && stats && (
        <div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
            {[
              { label: 'Food Lovers', value: stats.totalUsers, icon: '🍽️', color: 'bg-blue-50' },
              { label: 'Chefs', value: stats.totalChefs, icon: '👨‍🍳', color: 'bg-green-50' },
              { label: 'Recipes', value: stats.totalRecipes, icon: '📋', color: 'bg-yellow-50' },
              { label: 'Categories', value: stats.totalCategories, icon: '🏷️', color: 'bg-purple-50' },
            ].map(s => (
              <div key={s.label} className={`card p-5 ${s.color}`}>
                <div className="text-2xl mb-2">{s.icon}</div>
                <div className="text-3xl font-bold text-gray-900">{s.value}</div>
                <div className="text-sm text-gray-500 mt-1">{s.label}</div>
              </div>
            ))}
          </div>
          <div className="card p-6">
            <h2 className="font-bold text-gray-900 mb-4">Recent Recipes</h2>
            <div className="space-y-3">
              {stats.recentRecipes?.map(r => (
                <div key={r._id} className="flex items-center justify-between py-2 border-b border-gray-50 last:border-0">
                  <div>
                    <p className="font-medium text-sm text-gray-900">{r.title}</p>
                    <p className="text-xs text-gray-400">by {r.chef?.fullName}</p>
                  </div>
                  <span className="text-xs text-gray-400">{new Date(r.createdAt).toLocaleDateString()}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Users */}
      {tab === 'users' && (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b border-gray-100">
                <tr>
                  {['Name', 'Email', 'Role', 'Joined', 'Actions'].map(h => (
                    <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {users.map(u => (
                  <tr key={u._id} className="hover:bg-gray-50 transition">
                    <td className="px-4 py-3 font-medium text-gray-900">{u.fullName}</td>
                    <td className="px-4 py-3 text-gray-500">{u.email}</td>
                    <td className="px-4 py-3">
                      <select value={u.role} onChange={e => updateRole(u._id, e.target.value)}
                        className={`text-xs font-medium px-2 py-1 rounded-full border-0 cursor-pointer ${roleColors[u.role]}`}>
                        <option value="food_lover">Food Lover</option>
                        <option value="chef">Chef</option>
                        <option value="admin">Admin</option>
                      </select>
                    </td>
                    <td className="px-4 py-3 text-gray-400 text-xs">{new Date(u.createdAt).toLocaleDateString()}</td>
                    <td className="px-4 py-3">
                      <button onClick={() => deleteUser(u._id)} className="text-red-500 hover:text-red-700 text-xs font-medium">Delete</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Recipes */}
      {tab === 'recipes' && (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b border-gray-100">
                <tr>
                  {['Title', 'Chef', 'Category', 'Rating', 'Views', 'Actions'].map(h => (
                    <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {recipes.map(r => (
                  <tr key={r._id} className="hover:bg-gray-50 transition">
                    <td className="px-4 py-3 font-medium text-gray-900 max-w-xs truncate">{r.title}</td>
                    <td className="px-4 py-3 text-gray-500">{r.chef?.fullName}</td>
                    <td className="px-4 py-3 text-gray-500">{r.category?.name}</td>
                    <td className="px-4 py-3">
                      <span className="flex items-center gap-1">⭐ {r.averageRating > 0 ? r.averageRating : '—'}</span>
                    </td>
                    <td className="px-4 py-3 text-gray-500">{r.totalViews}</td>
                    <td className="px-4 py-3">
                      <button onClick={() => deleteRecipe(r._id)} className="text-red-500 hover:text-red-700 text-xs font-medium">Delete</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Categories */}
      {tab === 'categories' && (
        <div className="grid md:grid-cols-2 gap-6">
          <div className="card p-6">
            <h2 className="font-bold text-gray-900 mb-4">Add Category</h2>
            <form onSubmit={addCategory} className="space-y-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Icon (emoji)</label>
                <input value={newCat.icon} onChange={e => setNewCat(c => ({ ...c, icon: e.target.value }))} className="input w-20" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
                <input value={newCat.name} onChange={e => setNewCat(c => ({ ...c, name: e.target.value }))} required className="input" placeholder="Category name" />
              </div>
              <button type="submit" className="btn-primary">Add Category</button>
            </form>
          </div>
          <div className="card p-6">
            <h2 className="font-bold text-gray-900 mb-4">Existing Categories</h2>
            <div className="space-y-2">
              {categories.map(c => (
                <div key={c._id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <span className="font-medium text-gray-700">{c.icon} {c.name}</span>
                  <button onClick={() => deleteCategory(c._id)} className="text-red-400 hover:text-red-600 text-sm">Delete</button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

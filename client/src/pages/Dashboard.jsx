import { useState, useEffect } from 'react'
import api from '../api/axios.js'
import { useAuth } from '../context/AuthContext.jsx'
import StarRating from '../components/StarRating.jsx'

const EMPTY = { title: '', description: '', ingredients: [''], instructions: '', cookingTime: '', servingSize: '', category: '', image: null }

export default function Dashboard() {
  const { user, refreshUser } = useAuth()
  const [recipes, setRecipes] = useState([])
  const [categories, setCategories] = useState([])
  const [specialities, setSpecialities] = useState([])
  const [loading, setLoading] = useState(true)
  const [tab, setTab] = useState('recipes')
  const [showForm, setShowForm] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(EMPTY)
  const [formError, setFormError] = useState('')
  const [saving, setSaving] = useState(false)
  const [deleteId, setDeleteId] = useState(null)
  const [profile, setProfile] = useState({ fullName: user?.fullName || '', bio: '', speciality: '', instagram: '', website: '' })
  const [profileMsg, setProfileMsg] = useState('')

  useEffect(() => {
    Promise.all([
      api.get('/recipes/my'),
      api.get('/recipes/categories'),
      api.get('/specialities')
    ]).then(([r, c, s]) => {
      setRecipes(r.data)
      setCategories(c.data)
      setSpecialities(s.data)
    }).finally(() => setLoading(false))
  }, [])

  const openCreate = () => { setEditing(null); setForm(EMPTY); setFormError(''); setShowForm(true) }
  const openEdit = (r) => {
    setEditing(r._id)
    setForm({ title: r.title, description: r.description, ingredients: r.ingredients, instructions: r.instructions, cookingTime: r.cookingTime, servingSize: r.servingSize, category: r.category?._id || '', image: null })
    setFormError('')
    setShowForm(true)
  }

  const handleIngredient = (i, val) => {
    const arr = [...form.ingredients]; arr[i] = val; setForm(f => ({ ...f, ingredients: arr }))
  }
  const addIngredient = () => setForm(f => ({ ...f, ingredients: [...f.ingredients, ''] }))
  const removeIngredient = (i) => setForm(f => ({ ...f, ingredients: f.ingredients.filter((_, idx) => idx !== i) }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    setFormError('')
    const filled = form.ingredients.filter(i => i.trim())
    if (!filled.length) return setFormError('Add at least one ingredient')
    setSaving(true)
    try {
      const fd = new FormData()
      Object.entries({ title: form.title, description: form.description, instructions: form.instructions, cookingTime: form.cookingTime, servingSize: form.servingSize, category: form.category }).forEach(([k, v]) => fd.append(k, v))
      fd.append('ingredients', JSON.stringify(filled))
      if (form.image) fd.append('image', form.image)

      if (editing) {
        const { data } = await api.put(`/recipes/${editing}`, fd, { headers: { 'Content-Type': 'multipart/form-data' } })
        setRecipes(rs => rs.map(r => r._id === editing ? data : r))
      } else {
        const { data } = await api.post('/recipes', fd, { headers: { 'Content-Type': 'multipart/form-data' } })
        setRecipes(rs => [data, ...rs])
      }
      setShowForm(false)
    } catch (err) {
      setFormError(err.response?.data?.error || 'Failed to save recipe')
    } finally { setSaving(false) }
  }

  const handleDelete = async () => {
    try {
      await api.delete(`/recipes/${deleteId}`)
      setRecipes(rs => rs.filter(r => r._id !== deleteId))
      setDeleteId(null)
    } catch {}
  }

  const handleProfileSave = async (e) => {
    e.preventDefault()
    try {
      const fd = new FormData()
      fd.append('fullName', profile.fullName)
      fd.append('bio', profile.bio)
      fd.append('speciality', profile.speciality)
      fd.append('socialLinks', JSON.stringify({ instagram: profile.instagram, website: profile.website }))
      if (profile.image) fd.append('profileImage', profile.image)
      await api.put('/auth/profile', fd, { headers: { 'Content-Type': 'multipart/form-data' } })
      await refreshUser()
      setProfileMsg('Profile updated successfully!')
      setTimeout(() => setProfileMsg(''), 3000)
    } catch { setProfileMsg('Failed to update profile') }
  }

  const stats = [
  { label: 'Total Recipes', value: recipes.length },
  { label: 'Total Views', value: recipes.reduce((a, r) => a + (r.totalViews || 0), 0) },
  { label: 'Avg Rating', value: recipes.length ? (recipes.reduce((a, r) => a + r.averageRating, 0) / recipes.length).toFixed(1) : '—' },
  { label: 'Total Reviews', value: recipes.reduce((a, r) => a + (r.reviews?.length || 0), 0) },
];

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Chef Dashboard</h1>
          <p className="text-gray-500 text-sm mt-1">Welcome back, {user?.fullName}</p>
        </div>
        <button onClick={openCreate} className="btn-primary flex items-center gap-2">
          <span className="text-lg">+</span> New Recipe
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        {stats.map(s => (
          <div key={s.label} className="card p-5">
            <div className="text-2xl mb-1">{s.icon}</div>
            <div className="text-2xl font-bold text-gray-900">{s.value}</div>
            <div className="text-xs text-gray-500 mt-1">{s.label}</div>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-gray-100 p-1 rounded-xl w-fit mb-6">
        {['recipes', 'profile'].map(t => (
          <button key={t} onClick={() => setTab(t)}
            className={`px-5 py-2 rounded-lg text-sm font-medium transition capitalize ${tab === t ? 'bg-white shadow text-gray-900' : 'text-gray-500 hover:text-gray-700'}`}>
            {t === 'recipes' ? '📋 My Recipes' : '👤 Profile'}
          </button>
        ))}
      </div>

      {/* Recipes tab */}
      {tab === 'recipes' && (
        <div>
          {loading ? <p className="text-gray-400">Loading...</p> : recipes.length === 0 ? (
            <div className="text-center py-16 card">
              <div className="text-5xl mb-3">📭</div>
              <p className="text-gray-500">No recipes yet. Create your first one!</p>
              <button onClick={openCreate} className="btn-primary mt-4">+ New Recipe</button>
            </div>
          ) : (
            <div className="space-y-3">
              {recipes.map(r => (
                <div key={r._id} className="card p-4 flex items-center gap-4">
                  <div className="w-16 h-16 rounded-xl overflow-hidden bg-gray-100 shrink-0">
                    {r.imageUrl ? <img src={r.imageUrl} className="w-full h-full object-cover" alt="" />
                      : <div className="w-full h-full flex items-center justify-center text-2xl">🍽️</div>}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-gray-900 truncate">{r.title}</h3>
                    <div className="flex items-center gap-4 text-xs text-gray-500 mt-1">
                      <span>{r.category?.icon} {r.category?.name}</span>
                      <span>⏱ {r.cookingTime}m</span>
                      <span>⭐ {r.averageRating > 0 ? r.averageRating : 'New'}</span>
                      <span>👁 {r.totalViews}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button onClick={() => openEdit(r)} className="btn-secondary text-sm py-1.5 px-3">Edit</button>
                    <button onClick={() => setDeleteId(r._id)} className="btn-danger text-sm py-1.5 px-3">Delete</button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Profile tab */}
      {tab === 'profile' && (
        <form onSubmit={handleProfileSave} className="card p-6 max-w-xl space-y-4">
          {profileMsg && <div className={`text-sm px-4 py-2 rounded-lg ${profileMsg.includes('success') ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-600'}`}>{profileMsg}</div>}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
            <input value={profile.fullName} onChange={e => setProfile(p => ({ ...p, fullName: e.target.value }))} className="input" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Speciality</label>
            <select value={profile.speciality} onChange={e => setProfile(p => ({ ...p, speciality: e.target.value }))} className="input">
              <option value="">Select a speciality...</option>
              {specialities.map(s => <option key={s._id} value={s.name}>{s.icon} {s.name}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Bio</label>
            <textarea value={profile.bio} onChange={e => setProfile(p => ({ ...p, bio: e.target.value }))} className="input resize-none h-24" placeholder="Tell us about yourself..." />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Instagram URL</label>
            <input value={profile.instagram} onChange={e => setProfile(p => ({ ...p, instagram: e.target.value }))} className="input" placeholder="https://instagram.com/yourhandle" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Website</label>
            <input value={profile.website} onChange={e => setProfile(p => ({ ...p, website: e.target.value }))} className="input" placeholder="https://yourwebsite.com" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Profile Photo</label>
            <input type="file" accept="image/*" onChange={e => setProfile(p => ({ ...p, image: e.target.files[0] }))} className="input" />
          </div>
          <button type="submit" className="btn-primary">Save Profile</button>
        </form>
      )}

      {/* Recipe Form Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-start justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl w-full max-w-2xl my-8 shadow-2xl">
            <div className="flex items-center justify-between p-6 border-b border-gray-100">
              <h2 className="text-lg font-bold text-gray-900">{editing ? 'Edit Recipe' : 'New Recipe'}</h2>
              <button onClick={() => setShowForm(false)} className="text-gray-400 hover:text-gray-600 text-2xl leading-none">&times;</button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              {formError && <div className="bg-red-50 text-red-600 text-sm px-4 py-3 rounded-lg">{formError}</div>}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Title *</label>
                <input value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} required className="input" placeholder="Recipe title" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Description *</label>
                <textarea value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} required className="input resize-none h-20" />
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Category *</label>
                  <select value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value }))} required className="input">
                    <option value="">Select...</option>
                    {categories.map(c => <option key={c._id} value={c._id}>{c.icon} {c.name}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Cook Time (min) *</label>
                  <input type="number" value={form.cookingTime} onChange={e => setForm(f => ({ ...f, cookingTime: e.target.value }))} required className="input" min="1" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Servings *</label>
                  <input type="number" value={form.servingSize} onChange={e => setForm(f => ({ ...f, servingSize: e.target.value }))} required className="input" min="1" />
                </div>
              </div>
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-sm font-medium text-gray-700">Ingredients *</label>
                  <button type="button" onClick={addIngredient} className="text-primary-600 text-sm font-medium hover:underline">+ Add</button>
                </div>
                <div className="space-y-2">
                  {form.ingredients.map((ing, i) => (
                    <div key={i} className="flex gap-2">
                      <input value={ing} onChange={e => handleIngredient(i, e.target.value)} className="input" placeholder={`Ingredient ${i + 1}`} />
                      {form.ingredients.length > 1 && (
                        <button type="button" onClick={() => removeIngredient(i)} className="text-red-400 hover:text-red-600 px-2">&times;</button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Instructions *</label>
                <textarea value={form.instructions} onChange={e => setForm(f => ({ ...f, instructions: e.target.value }))} required className="input resize-none h-32" placeholder="Step by step instructions..." />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Recipe Image</label>
                <input type="file" accept="image/*" onChange={e => setForm(f => ({ ...f, image: e.target.files[0] }))} className="input" />
              </div>
              <div className="flex gap-3 pt-2">
                <button type="submit" disabled={saving} className="btn-primary flex-1">
                  {saving ? 'Saving...' : (editing ? 'Update Recipe' : 'Create Recipe')}
                </button>
                <button type="button" onClick={() => setShowForm(false)} className="btn-secondary flex-1">Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete confirm modal */}
      {deleteId && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-6 max-w-sm w-full shadow-2xl">
            <h3 className="text-lg font-bold text-gray-900 mb-2">Delete Recipe?</h3>
            <p className="text-gray-500 text-sm mb-6">This action cannot be undone.</p>
            <div className="flex gap-3">
              <button onClick={handleDelete} className="btn-danger flex-1">Yes, Delete</button>
              <button onClick={() => setDeleteId(null)} className="btn-secondary flex-1">Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

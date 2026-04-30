import { useState, useEffect } from 'react'
import api from '../api/axios.js'
import ChefCard from '../components/ChefCard.jsx'

export default function ChefDirectory() {
  const [chefs, setChefs] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [speciality, setSpeciality] = useState('')

  const fetchChefs = async () => {
    setLoading(true)
    try {
      const params = {}
      if (search) params.search = search
      if (speciality) params.speciality = speciality
      const { data } = await api.get('/chefs', { params })
      setChefs(data)
    } catch (err) { console.error(err) }
    finally { setLoading(false) }
  }

  useEffect(() => { fetchChefs() }, [])

  const specialities = ['Italian', 'Indian', 'French', 'Japanese', 'Vegan', 'Pastry', 'BBQ']

  return (
    <div className="max-w-7xl mx-auto px-4 py-10">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Discover Culinary Masters</h1>
        <p className="text-gray-500">Meet the world-class chefs behind our most beloved recipes</p>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 mb-8">
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by chef name..."
          className="input max-w-xs" onKeyDown={e => e.key === 'Enter' && fetchChefs()} />
        <div className="flex gap-2 flex-wrap">
          <button onClick={() => { setSpeciality(''); fetchChefs() }}
            className={`px-3 py-2 rounded-full text-sm border transition ${!speciality ? 'bg-primary-600 text-white border-primary-600' : 'bg-white text-gray-600 border-gray-200 hover:border-primary-300'}`}>
            All
          </button>
          {specialities.map(s => (
            <button key={s} onClick={() => { setSpeciality(s); fetchChefs() }}
              className={`px-3 py-2 rounded-full text-sm border transition ${speciality === s ? 'bg-primary-600 text-white border-primary-600' : 'bg-white text-gray-600 border-gray-200 hover:border-primary-300'}`}>
              {s}
            </button>
          ))}
        </div>
        <button onClick={fetchChefs} className="btn-primary text-sm px-5">Search</button>
      </div>

      {loading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-5">
          {[...Array(10)].map((_, i) => (
            <div key={i} className="card p-5 animate-pulse flex flex-col items-center">
              <div className="w-20 h-20 rounded-full bg-gray-200 mb-4" />
              <div className="h-4 bg-gray-200 rounded w-3/4 mb-2" />
              <div className="h-3 bg-gray-200 rounded w-1/2" />
            </div>
          ))}
        </div>
      ) : chefs.length === 0 ? (
        <div className="text-center py-20 text-gray-400">
          <div className="text-6xl mb-4">👨‍🍳</div>
          <p>No chefs found.</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-5">
          {chefs.map(chef => <ChefCard key={chef._id} chef={chef} />)}
        </div>
      )}
    </div>
  )
}

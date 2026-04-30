import { useState } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'

export default function Navbar() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [menuOpen, setMenuOpen] = useState(false)

  const handleLogout = () => { logout(); navigate('/') }
  const isActive = (path) => location.pathname === path

  return (
    <nav className="bg-white border-b border-gray-100 sticky top-0 z-50 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2">
            <span className="text-2xl">🍳</span>
            <span className="text-xl font-bold text-primary-700">RecipeNest</span>
          </Link>

          {/* Desktop nav */}
          <div className="hidden md:flex items-center gap-6">
            <Link to="/" className={`text-sm font-medium transition-colors ${isActive('/') ? 'text-primary-600' : 'text-gray-600 hover:text-primary-600'}`}>Recipes</Link>
            <Link to="/chefs" className={`text-sm font-medium transition-colors ${isActive('/chefs') ? 'text-primary-600' : 'text-gray-600 hover:text-primary-600'}`}>Chefs</Link>
            {user && <Link to="/bookmarks" className={`text-sm font-medium transition-colors ${isActive('/bookmarks') ? 'text-primary-600' : 'text-gray-600 hover:text-primary-600'}`}>Bookmarks</Link>}
            {(user?.role === 'chef' || user?.role === 'admin') && (
              <Link to="/dashboard" className={`text-sm font-medium transition-colors ${isActive('/dashboard') ? 'text-primary-600' : 'text-gray-600 hover:text-primary-600'}`}>Dashboard</Link>
            )}
            {user?.role === 'admin' && (
              <Link to="/admin" className="text-sm font-medium text-purple-600 hover:text-purple-800">Admin</Link>
            )}
          </div>

          {/* Auth buttons */}
          <div className="hidden md:flex items-center gap-3">
            {user ? (
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-2">
                  {user.profileImage ? (
                    <img src={user.profileImage} alt="" className="w-8 h-8 rounded-full object-cover" />
                  ) : (
                    <div className="w-8 h-8 rounded-full bg-primary-100 flex items-center justify-center">
                      <span className="text-primary-700 font-semibold text-sm">{user.fullName?.[0]}</span>
                    </div>
                  )}
                  <span className="text-sm font-medium text-gray-700">{user.fullName?.split(' ')[0]}</span>
                </div>
                <button onClick={handleLogout} className="btn-secondary text-sm py-1.5">Logout</button>
              </div>
            ) : (
              <>
                <Link to="/login" className="btn-secondary text-sm py-1.5">Log In</Link>
                <Link to="/register" className="btn-primary text-sm py-1.5">Sign Up</Link>
              </>
            )}
          </div>

          {/* Mobile hamburger */}
          <button onClick={() => setMenuOpen(!menuOpen)} className="md:hidden p-2 rounded-lg text-gray-600">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              {menuOpen ? <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        : <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />}
            </svg>
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {menuOpen && (
        <div className="md:hidden border-t border-gray-100 bg-white px-4 py-3 space-y-2">
          <Link to="/" onClick={() => setMenuOpen(false)} className="block py-2 text-sm text-gray-700">Recipes</Link>
          <Link to="/chefs" onClick={() => setMenuOpen(false)} className="block py-2 text-sm text-gray-700">Chefs</Link>
          {user && <Link to="/bookmarks" onClick={() => setMenuOpen(false)} className="block py-2 text-sm text-gray-700">Bookmarks</Link>}
          {(user?.role === 'chef' || user?.role === 'admin') && <Link to="/dashboard" onClick={() => setMenuOpen(false)} className="block py-2 text-sm text-gray-700">Dashboard</Link>}
          {user?.role === 'admin' && <Link to="/admin" onClick={() => setMenuOpen(false)} className="block py-2 text-sm text-purple-600">Admin Panel</Link>}
          {user ? (
            <button onClick={() => { handleLogout(); setMenuOpen(false) }} className="block w-full text-left py-2 text-sm text-red-600">Logout</button>
          ) : (
            <div className="flex gap-2 pt-2">
              <Link to="/login" onClick={() => setMenuOpen(false)} className="btn-secondary text-sm flex-1 text-center">Log In</Link>
              <Link to="/register" onClick={() => setMenuOpen(false)} className="btn-primary text-sm flex-1 text-center">Sign Up</Link>
            </div>
          )}
        </div>
      )}
    </nav>
  )
}

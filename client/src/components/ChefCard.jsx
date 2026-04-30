import { Link } from 'react-router-dom'

export default function ChefCard({ chef }) {
  const { _id, fullName, speciality, profileImage, bio, recipeCount } = chef
  return (
    <Link to={`/chefs/${_id}`} className="card group hover:shadow-md transition-shadow duration-200 p-5 flex flex-col items-center text-center">
      <div className="w-20 h-20 rounded-full overflow-hidden bg-primary-100 mb-4 ring-4 ring-primary-50 group-hover:ring-primary-100 transition-all">
        {profileImage ? (
          <img src={profileImage} alt={fullName} className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-3xl font-bold text-primary-600">
            {fullName?.[0]}
          </div>
        )}
      </div>
      <h3 className="font-semibold text-gray-900 group-hover:text-primary-700 transition-colors">{fullName}</h3>
      {speciality && <span className="badge bg-primary-50 text-primary-700 mt-1">{speciality}</span>}
      {bio && <p className="text-sm text-gray-500 mt-2 line-clamp-2">{bio}</p>}
      <div className="mt-3 text-xs text-gray-400 font-medium">{recipeCount || 0} recipes</div>
    </Link>
  )
}

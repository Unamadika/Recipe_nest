import { Link } from 'react-router-dom'

export default function RecipeCard({ recipe }) {
  const { _id, title, description, imageUrl, chef, category, averageRating, cookingTime, servingSize } = recipe

  return (
    <Link to={`/recipes/${_id}`} className="card group hover:shadow-md transition-shadow duration-200 flex flex-col">
      <div className="relative overflow-hidden h-48 bg-gray-100">
        {imageUrl ? (
          <img src={imageUrl} alt={title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-5xl bg-gradient-to-br from-green-50 to-green-100">🍽️</div>
        )}
        {category && (
          <span className="absolute top-3 left-3 badge bg-white/90 text-gray-700 shadow-sm">
            {category.icon} {category.name}
          </span>
        )}
      </div>
      <div className="p-4 flex flex-col flex-1">
        <h3 className="font-semibold text-gray-900 text-base leading-snug mb-1 group-hover:text-primary-700 transition-colors line-clamp-2">{title}</h3>
        <p className="text-sm text-gray-500 line-clamp-2 mb-3 flex-1">{description}</p>
        <div className="flex items-center justify-between text-xs text-gray-500 border-t border-gray-50 pt-3">
          <div className="flex items-center gap-1">
            {chef?.profileImage ? (
              <img src={chef.profileImage} className="w-5 h-5 rounded-full object-cover" alt="" />
            ) : (
              <div className="w-5 h-5 rounded-full bg-primary-100 flex items-center justify-center">
                <span className="text-primary-700 text-xs font-bold">{chef?.fullName?.[0]}</span>
              </div>
            )}
            <span>{chef?.fullName}</span>
          </div>
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1">⭐ {averageRating > 0 ? averageRating.toFixed(1) : 'New'}</span>
            <span>⏱ {cookingTime}m</span>
            <span>👥 {servingSize}</span>
          </div>
        </div>
      </div>
    </Link>
  )
}

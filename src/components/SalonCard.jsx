import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { scissorAction } from '../utils/scissorEvents'
import {
  MapPin,
  Star,
  ArrowUpRight,
  Heart,
  Scissors
} from 'lucide-react'
import { isFavoriteSalon, toggleFavoriteSalon } from '../utils/favorites'

function SalonCard({ id, name, location, rating, price, image, images = [], services = [] }) {
  const navigate = useNavigate()
  const [imageError, setImageError] = useState(false)
  const [isFavorite, setIsFavorite] = useState(() => isFavoriteSalon(id))
  useEffect(() => {
    setImageError(false)
  }, [image, id])

  const fallbackImage =
    'https://images.unsplash.com/photo-1503951914875-452162b0f3f1?w=800'

  useEffect(() => {
    setIsFavorite(isFavoriteSalon(id))

    const handleSync = () => {
      setIsFavorite(isFavoriteSalon(id))
    }

    window.addEventListener('barbero_favorites_updated', handleSync)
    return () => window.removeEventListener('barbero_favorites_updated', handleSync)
  }, [id])

  const handleFavorite = (e) => {
    e.stopPropagation()
    const newState = toggleFavoriteSalon(id)
    setIsFavorite(newState)
  }

  return (
    <div
      onClick={() => navigate(`/salon/${id}`)}
      onMouseEnter={(e) => {
        if (!e.target.closest('button')) {
          scissorAction('hover')
         }
      }}
      onMouseLeave={() => scissorAction('leave')}
      className="bg-white rounded-2xl overflow-hidden border border-gray-200 hover:border-gray-300 hover:shadow-xl transition-all duration-300 group flex flex-col justify-between cursor-pointer"
    >

      {/* Top Section: Cover Image & Overlay Badges */}
      <div>
        <div className="h-52 overflow-hidden relative bg-gray-100">
          <img
            src={imageError ? fallbackImage : (images[0] || image || fallbackImage)}
            alt={`${name} salon`}
            onError={() => setImageError(true)}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />

          {/* Featured Badge */}
          <span className="absolute top-3.5 left-3.5 bg-white/95 backdrop-blur-xs text-gray-900 text-[11px] font-bold px-3 py-1 rounded-full shadow-xs">
            Featured
          </span>

          {/* Persistent Favorite Button */}
          <button
            type="button"
            onClick={handleFavorite}
            aria-label={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
            className="absolute top-3 right-3 bg-white/95 backdrop-blur-xs p-2.5 rounded-full shadow-md hover:scale-110 active:scale-95 transition cursor-pointer"
          >
            <Heart
              size={17}
              className={
                isFavorite
                  ? 'text-red-500 fill-red-500 transition-colors'
                  : 'text-gray-600 hover:text-red-400 transition-colors'
              }
            />
          </button>
        </div>

        {/* Salon Details */}
        <div className="p-5">
          <div className="flex items-start justify-between gap-3">
            <h3 className="text-lg font-bold text-gray-900 group-hover:text-orange-500 transition-colors line-clamp-1">
              {name}
            </h3>

            {rating && (
              <div className="flex items-center gap-1 text-xs font-bold text-gray-800 bg-gray-50 px-2 py-1 rounded-lg border border-gray-100 shrink-0">
                <Star size={13} className="text-yellow-500 fill-yellow-500" />
                <span>{rating}</span>
              </div>
            )}
          </div>

          <p className="flex items-center gap-1.5 text-gray-500 text-xs mt-2.5 line-clamp-1">
            <MapPin size={14} className="text-orange-500 shrink-0" />
            <span>{location}</span>
          </p>

          {/* Services preview tags if provided */}
          {services && services.length > 0 && (
            <div className="flex flex-wrap gap-1.5 mt-3 pt-3 border-t border-gray-100">
              {services.slice(0, 3).map((svc) => (
                <span
                  key={svc._id || svc.name || svc}
                  className="text-[10px] font-semibold text-gray-600 bg-gray-50 px-2 py-0.5 rounded-md border border-gray-100 flex items-center gap-1"
                >
                  <Scissors size={10} className="text-orange-500" />
                  {svc.name || svc}
                </span>
              ))}
              {services.length > 3 && (
                <span className="text-[10px] font-semibold text-gray-400 self-center">
                  +{services.length - 3} more
                </span>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Bottom Section: Starting Price & Action */}
      <div className="p-5 pt-0">
        <div className="border-t border-gray-100 pt-3.5 flex items-center justify-between">
          <div>
            <p className="text-[11px] uppercase tracking-wider text-gray-400 font-semibold">Starting from</p>
            <p className="font-extrabold text-gray-900 text-lg">₹{price}</p>
          </div>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation()
              navigate(`/salon/${id}`)
            }}
            className="flex items-center gap-1 bg-gray-900 text-white px-4 py-2 rounded-xl text-xs font-semibold hover:bg-orange-500 transition cursor-pointer"
          >
            <span>View Details</span>
            <ArrowUpRight size={14} />
          </button>
        </div>
      </div>
    </div>
  )
}

export default SalonCard

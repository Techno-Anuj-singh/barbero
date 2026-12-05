import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import {
  MapPin,
  Star,
  ArrowLeft,
  Clock,
  Phone,
  CheckCircle2,
  Calendar,
  Sparkles,
  ShieldCheck,
  AlertCircle,
  Heart
} from 'lucide-react'
import API from '../api/axios'
import { isFavoriteSalon, toggleFavoriteSalon } from '../utils/favorites'

function SalonDetails() {
  const { id } = useParams()
  const navigate = useNavigate()

  const [salon, setSalon] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [imageError, setImageError] = useState(false)
  const [isFavorite, setIsFavorite] = useState(() => isFavoriteSalon(id))

  const fallbackImage =
    'https://images.unsplash.com/photo-1503951914875-452162b0f3f1?w=1200'

  useEffect(() => {
    const fetchSalon = async () => {
      try {
        setLoading(true)
        setError('')
        const response = await API.get(`/salons/${id}`)
        setSalon(response.data)
      } catch (err) {
        console.error('Failed to fetch salon:', err)
        setError('Salon details could not be found or loaded.')
      } finally {
        setLoading(false)
      }
    }

    fetchSalon()
  }, [id])

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 py-12 px-6">
        <div className="max-w-6xl mx-auto animate-pulse">
          <div className="h-6 bg-gray-200 rounded w-28 mb-6" />
          <div className="h-80 bg-gray-200 rounded-3xl mb-8" />
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-6">
              <div className="h-10 bg-gray-200 rounded w-3/4" />
              <div className="h-5 bg-gray-200 rounded w-1/2" />
              <div className="h-28 bg-gray-200 rounded-2xl" />
              <div className="h-60 bg-gray-200 rounded-2xl" />
            </div>
            <div className="h-80 bg-gray-200 rounded-3xl" />
          </div>
        </div>
      </div>
    )
  }

  if (error || !salon) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center px-6">
        <div className="bg-white border border-gray-200 rounded-3xl p-10 max-w-md w-full text-center shadow-sm">
          <AlertCircle className="mx-auto text-red-500 mb-4" size={48} />
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Salon Not Found</h2>
          <p className="text-gray-500 text-sm mb-6">
            The salon you are looking for does not exist or may have been removed.
          </p>
          <button
            onClick={() => navigate('/explore')}
            className="bg-orange-500 hover:bg-orange-600 text-white font-medium px-6 py-2.5 rounded-xl text-sm transition cursor-pointer"
          >
            Back to Explore Salons
          </button>
        </div>
      </div>
    )
  }

  const startingPrice = salon.services?.length
    ? Math.min(...salon.services.map((service) => service.price))
    : 0

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-6">
      <div className="max-w-6xl mx-auto">

        {/* Back Button */}
        <button
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-2 mb-6 text-sm font-medium text-gray-600 hover:text-orange-500 transition cursor-pointer"
        >
          <ArrowLeft size={18} />
          Back to Salons
        </button>

        {/* Hero Image Section with Badges */}
        <div className="relative h-72 md:h-96 rounded-3xl overflow-hidden shadow-sm bg-gray-900">
          <img
            src={imageError || !salon.image ? fallbackImage : salon.image}
            alt={salon.name}
            onError={() => setImageError(true)}
            className="w-full h-full object-cover opacity-95"
          />

          {/* Floating Badges */}
          <div className="absolute top-5 left-5 flex flex-wrap gap-2">
            <span
              className={`text-xs font-semibold px-3.5 py-1.5 rounded-full backdrop-blur-md shadow-sm ${
                salon.isOpen
                  ? 'bg-emerald-500 text-white'
                  : 'bg-gray-900/80 text-gray-200'
              }`}
            >
              {salon.isOpen ? '● Open Now' : '○ Currently Closed'}
            </span>

            <span className="bg-white/95 backdrop-blur-md text-gray-900 text-xs font-semibold px-3 py-1.5 rounded-full flex items-center gap-1 shadow-sm">
              <Star size={14} className="text-yellow-500 fill-yellow-500" />
              {salon.rating || '4.8'} (Verified)
            </span>
          </div>

          {/* Favorite Button */}
          <button
            type="button"
            onClick={() => setIsFavorite(toggleFavoriteSalon(id))}
            aria-label={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
            className="absolute top-5 right-5 bg-white/95 backdrop-blur-md p-3 rounded-full shadow-md hover:scale-110 active:scale-95 transition cursor-pointer"
          >
            <Heart
              size={19}
              className={
                isFavorite
                  ? 'text-red-500 fill-red-500 transition-colors'
                  : 'text-gray-600 hover:text-red-400 transition-colors'
              }
            />
          </button>

          <div className="absolute bottom-5 right-5 hidden sm:flex items-center gap-2 bg-black/60 backdrop-blur-md text-white text-xs px-3.5 py-2 rounded-full">
            <ShieldCheck size={16} className="text-orange-400" />
            Barbero Certified Partner
          </div>
        </div>

        {/* Main Content Grid: Details (Left) + Sticky Booking Card (Right) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mt-8">

          {/* Left Column: Salon Info, About, Services Menu */}
          <div className="lg:col-span-8 space-y-8">

            {/* Header Card */}
            <div className="bg-white p-6 md:p-8 rounded-3xl border border-gray-200 shadow-sm">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <h1 className="text-3xl md:text-4xl font-extrabold text-gray-900">
                    {salon.name}
                  </h1>

                  <p className="flex items-center gap-2 text-gray-500 text-sm mt-3">
                    <MapPin size={18} className="text-orange-500 shrink-0" />
                    <span>{salon.address}, {salon.city}</span>
                  </p>
                </div>

                {salon.phone && (
                  <a
                    href={`tel:${salon.phone}`}
                    className="inline-flex items-center gap-2 text-sm bg-gray-50 hover:bg-orange-50 text-gray-700 hover:text-orange-600 px-4 py-2.5 rounded-xl border border-gray-200 transition"
                  >
                    <Phone size={16} className="text-orange-500" />
                    <span>{salon.phone}</span>
                  </a>
                )}
              </div>

              {/* Highlights Chips */}
              <div className="flex flex-wrap gap-3 mt-6 pt-6 border-t border-gray-100">
                <span className="inline-flex items-center gap-1.5 text-xs font-medium text-gray-700 bg-gray-50 px-3 py-1.5 rounded-lg border border-gray-200">
                  <CheckCircle2 size={14} className="text-emerald-500" />
                  Air Conditioned
                </span>
                <span className="inline-flex items-center gap-1.5 text-xs font-medium text-gray-700 bg-gray-50 px-3 py-1.5 rounded-lg border border-gray-200">
                  <CheckCircle2 size={14} className="text-emerald-500" />
                  Sanitized Equipment
                </span>
                <span className="inline-flex items-center gap-1.5 text-xs font-medium text-gray-700 bg-gray-50 px-3 py-1.5 rounded-lg border border-gray-200">
                  <Sparkles size={14} className="text-orange-500" />
                  Professional Barbers
                </span>
              </div>
            </div>

            {/* About Section */}
            <div className="bg-white p-6 md:p-8 rounded-3xl border border-gray-200 shadow-sm">
              <h2 className="text-xl font-bold text-gray-900 mb-3">About this Salon</h2>
              <p className="text-gray-600 leading-relaxed text-sm md:text-base">
                {salon.description ||
                  'Welcome to a modern grooming experience. Offering top-quality haircuts, beard trims, styling, and relaxing treatments in a comfortable and hygienic environment.'}
              </p>
            </div>

            {/* Services & Pricing Menu */}
            <div className="bg-white p-6 md:p-8 rounded-3xl border border-gray-200 shadow-sm">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="text-2xl font-bold text-gray-900">Services & Pricing</h2>
                  <p className="text-gray-500 text-sm mt-1">
                    Select a service to book directly or customize at appointment time.
                  </p>
                </div>
                <span className="text-xs bg-orange-50 text-orange-600 font-semibold px-3 py-1 rounded-full">
                  {salon.services?.length || 0} Available
                </span>
              </div>

              <div className="space-y-4">
                {salon.services && salon.services.length > 0 ? (
                  salon.services.map((service) => (
                    <div
                      key={service._id || service.name}
                      className="flex flex-col sm:flex-row sm:items-center justify-between p-4 md:p-5 rounded-2xl border border-gray-200 hover:border-orange-500 hover:shadow-md transition bg-white gap-4"
                    >
                      <div>
                        <h3 className="font-bold text-gray-900 text-base">
                          {service.name}
                        </h3>

                        <div className="flex items-center gap-4 text-xs text-gray-500 mt-2">
                          <span className="flex items-center gap-1.5 bg-gray-100 px-2.5 py-1 rounded-md">
                            <Clock size={13} className="text-orange-500" />
                            {service.duration || 30} mins
                          </span>
                          <span className="text-gray-400">•</span>
                          <span>Instant Slot Booking</span>
                        </div>
                      </div>

                      <div className="flex items-center justify-between sm:justify-end gap-4 border-t sm:border-t-0 pt-3 sm:pt-0 border-gray-100">
                        <div className="text-right">
                          <span className="text-xs text-gray-400 block">Price</span>
                          <span className="text-xl font-extrabold text-gray-900">
                            ₹{service.price}
                          </span>
                        </div>

                        <button
                          onClick={() =>
                            navigate(
                              `/booking/${salon._id}?service=${encodeURIComponent(
                                service.name
                              )}`
                            )
                          }
                          className="bg-gray-900 hover:bg-orange-500 text-white px-5 py-2.5 rounded-xl text-sm font-semibold transition cursor-pointer"
                        >
                          Book Service
                        </button>
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-gray-500 text-sm py-4">No services listed yet.</p>
                )}
              </div>
            </div>

          </div>

          {/* Right Column: Sticky Booking Summary Sidebar */}
          <div className="lg:col-span-4">
            <div className="bg-white p-6 md:p-8 rounded-3xl border border-gray-200 shadow-sm sticky top-6">

              <div className="pb-6 border-b border-gray-100">
                <span className="text-xs uppercase tracking-wider text-gray-400 font-semibold">
                  Starting Price
                </span>
                <div className="flex items-baseline gap-1 mt-1">
                  <span className="text-3xl font-extrabold text-gray-900">
                    ₹{startingPrice}
                  </span>
                  <span className="text-xs text-gray-500">/ service</span>
                </div>
              </div>

              {/* Quick Info Points */}
              <div className="py-6 space-y-4 border-b border-gray-100 text-sm">
                <div className="flex items-start gap-3 text-gray-600">
                  <Clock size={18} className="text-orange-500 shrink-0 mt-0.5" />
                  <div>
                    <strong className="text-gray-900 block">Opening Status</strong>
                    <span>
                      {salon.isOpen
                        ? 'Open today for appointments'
                        : 'Currently closed (online booking available)'}
                    </span>
                  </div>
                </div>

                <div className="flex items-start gap-3 text-gray-600">
                  <MapPin size={18} className="text-orange-500 shrink-0 mt-0.5" />
                  <div>
                    <strong className="text-gray-900 block">Location</strong>
                    <span className="line-clamp-2">
                      {salon.address}, {salon.city}
                    </span>
                  </div>
                </div>

                <div className="flex items-start gap-3 text-gray-600">
                  <Calendar size={18} className="text-orange-500 shrink-0 mt-0.5" />
                  <div>
                    <strong className="text-gray-900 block">Reservation Policy</strong>
                    <span>Instant confirmation, pay at salon</span>
                  </div>
                </div>
              </div>

              {/* Main Action CTA */}
              <button
                onClick={() => navigate(`/booking/${salon._id}`)}
                className="w-full mt-6 bg-orange-500 hover:bg-orange-600 text-white py-3.5 px-6 rounded-xl font-bold text-base transition shadow-md hover:shadow-orange-200 cursor-pointer flex items-center justify-center gap-2"
              >
                <Calendar size={18} />
                Book Appointment
              </button>

              <p className="text-center text-xs text-gray-400 mt-4">
                Safe & secure booking • Free cancellation
              </p>

            </div>
          </div>

        </div>

      </div>
    </div>
  )
}

export default SalonDetails

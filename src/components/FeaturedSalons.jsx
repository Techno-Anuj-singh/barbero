import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Sparkles, ArrowRight, AlertCircle } from 'lucide-react'
import SalonCard from './SalonCard'
import API from '../api/axios'

function FeaturedSalons() {
  const [salons, setSalons] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const fetchSalons = async () => {
      try {
        setLoading(true)
        setError('')
        const response = await API.get('/salons')
        setSalons(response.data.salons || [])
      } catch (err) {
        console.error('Failed to fetch salons:', err)
        setError('Unable to load featured salons from server.')
      } finally {
        setLoading(false)
      }
    }

    fetchSalons()
  }, [])

  return (
    <section className="bg-white py-20 px-6 border-b border-gray-200">
      <div className="max-w-7xl mx-auto">

        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 text-orange-500 font-bold text-xs uppercase tracking-widest mb-2">
              <Sparkles size={14} />
              <span>Top Picks For You</span>
            </div>

            <h2 className="text-3xl md:text-4xl font-black text-gray-900">
              Featured Salons
            </h2>

            <p className="text-gray-500 text-sm mt-2 max-w-xl">
              Discover verified, top-rated grooming destinations with transparent prices and certified barbers.
            </p>
          </div>

          <Link
            to="/explore"
            className="inline-flex items-center gap-1.5 text-sm font-bold text-orange-500 hover:text-orange-600 transition shrink-0"
          >
            <span>View All Salons</span>
            <ArrowRight size={16} />
          </Link>
        </div>

        {/* Loading State: Skeletons */}
        {loading && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="bg-white rounded-2xl overflow-hidden border border-gray-200 animate-pulse"
              >
                <div className="h-52 bg-gray-200" />
                <div className="p-5 space-y-3">
                  <div className="h-5 bg-gray-200 rounded w-2/3" />
                  <div className="h-4 bg-gray-100 rounded w-1/2" />
                  <div className="h-3 bg-gray-100 rounded w-3/4 pt-2" />
                  <div className="pt-4 border-t border-gray-100 flex justify-between items-center">
                    <div className="h-5 bg-gray-200 rounded w-1/4" />
                    <div className="h-8 bg-gray-200 rounded w-1/3" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Error State */}
        {!loading && error && (
          <div className="bg-red-50 border border-red-200 rounded-2xl p-6 text-center max-w-md mx-auto my-6 text-red-700 text-sm flex items-center justify-center gap-2">
            <AlertCircle size={18} className="text-red-500 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Empty State */}
        {!loading && !error && salons.length === 0 && (
          <div className="text-center py-12 bg-gray-50 rounded-3xl border border-gray-200 max-w-lg mx-auto p-8">
            <p className="text-gray-500 text-sm mb-4">No salons are currently listed in the database.</p>
            <Link
              to="/explore"
              className="inline-block bg-orange-500 text-white font-bold px-6 py-2.5 rounded-xl text-xs"
            >
              Check Explore Page
            </Link>
          </div>
        )}

        {/* Salons Grid (Display up to 6 featured salons) */}
        {!loading && !error && salons.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {salons.slice(0, 6).map((salon) => (
              <SalonCard
                key={salon._id}
                id={salon._id}
                name={salon.name}
                location={`${salon.address}, ${salon.city}`}
                rating={salon.rating || 'New'}
                price={
                  salon.services?.length
                    ? Math.min(...salon.services.map((service) => service.price))
                    : 0
                }
                image={salon.images?.[0]}
                images={salon.images || []}
                services={salon.services || []}
              />
            ))}
          </div>
        )}

      </div>
    </section>
  )
}

export default FeaturedSalons

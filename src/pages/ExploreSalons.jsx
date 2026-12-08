import { useEffect, useState, useMemo } from 'react'
import { useSearchParams } from 'react-router-dom'
import {
  Search,
  MapPin,
  SlidersHorizontal,
  RotateCcw,
  AlertCircle,
  Scissors,
  X,
  ArrowUpDown
} from 'lucide-react'
import API from '../api/axios'
import SalonCard from '../components/SalonCard'
import { categories } from '../components/CategorySection'

function ExploreSalons() {
  const [searchParams, setSearchParams] = useSearchParams()

  const [salons, setSalons] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  // Search, Filter & Sort state derived from URL searchParams
  const searchQuery = searchParams.get('search') || ''
  const selectedCity = searchParams.get('city') || 'ALL'
  const selectedCategory = searchParams.get('category') || 'ALL'
  const sortBy = searchParams.get('sort') || 'FEATURED'

  // Fetch all salons from the backend
  const fetchSalons = async () => {
    try {
      setLoading(true)
      setError('')
      const response = await API.get('/salons')
      setSalons(response.data.salons || [])
    } catch (err) {
      console.error('Failed to fetch salons:', err)
      setError('Unable to load salons from server. Please check your connection and try again.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchSalons()
  }, [])

  // Helper to update specific search params in URL
  const updateFilter = (key, value) => {
    const updated = new URLSearchParams(searchParams)
    if (!value || value === 'ALL' || (key === 'sort' && value === 'FEATURED')) {
      updated.delete(key)
    } else {
      updated.set(key, value)
    }
    setSearchParams(updated, { replace: true })
  }

  // Clear all active filters
  const handleResetFilters = () => {
    setSearchParams({}, { replace: true })
  }

  // Extract unique cities from backend salons dynamically
  const availableCities = useMemo(() => {
    const cities = salons
      .map((salon) => salon.city?.trim())
      .filter((city) => Boolean(city))
    return Array.from(new Set(cities))
  }, [salons])

  // Helper to calculate minimum price for a salon
  const getMinPrice = (salon) => {
    if (!salon.services || salon.services.length === 0) return 0
    return Math.min(...salon.services.map((s) => s.price || 0))
  }

  // Filter & Sort salons
  const filteredAndSortedSalons = useMemo(() => {
    const filtered = salons.filter((salon) => {
      // 1. Keyword search (matches salon name, address, or city)
      const queryLower = searchQuery.trim().toLowerCase()
      const matchesKeyword =
        !queryLower ||
        salon.name?.toLowerCase().includes(queryLower) ||
        salon.address?.toLowerCase().includes(queryLower) ||
        salon.city?.toLowerCase().includes(queryLower)

      // 2. City filter
      const matchesCity =
        selectedCity === 'ALL' ||
        salon.city?.toLowerCase() === selectedCity.toLowerCase()

      // 3. Service category filter
      const matchesCategory =
        selectedCategory === 'ALL' ||
        salon.services?.some((service) => {
          const serviceName = service.name?.toLowerCase() || ''
          const cat = selectedCategory.toLowerCase()

          if (serviceName.includes(cat)) return true
          if (cat.includes('beard') && serviceName.includes('beard')) return true
          if (cat.includes('haircut') && (serviceName.includes('hair') || serviceName.includes('cut'))) return true
          if (cat.includes('spa') && serviceName.includes('spa')) return true
          if (cat.includes('facial') && serviceName.includes('facial')) return true
          if (cat.includes('color') && (serviceName.includes('color') || serviceName.includes('colour'))) return true
          if (cat.includes('groom') && (serviceName.includes('groom') || serviceName.includes('style'))) return true
          return false
        })

      return matchesKeyword && matchesCity && matchesCategory
    })

    // Apply Sorting
    return filtered.sort((a, b) => {
      if (sortBy === 'PRICE_ASC') {
        return getMinPrice(a) - getMinPrice(b)
      }
      if (sortBy === 'PRICE_DESC') {
        return getMinPrice(b) - getMinPrice(a)
      }
      if (sortBy === 'RATING_DESC') {
        const ratingA = parseFloat(a.rating) || 0
        const ratingB = parseFloat(b.rating) || 0
        return ratingB - ratingA
      }
      return 0 // Default: Featured / natural order
    })
  }, [salons, searchQuery, selectedCity, selectedCategory, sortBy])

  const isFiltered =
    searchQuery.trim() !== '' ||
    selectedCity !== 'ALL' ||
    selectedCategory !== 'ALL' ||
    sortBy !== 'FEATURED'

  return (
    <div className="min-h-screen bg-gray-50 py-10 px-6">
      <div className="max-w-7xl mx-auto">

        {/* Page Header */}
        <div className="mb-8">
          <p className="text-orange-500 font-bold text-xs uppercase tracking-widest mb-2">
            Salon Discovery & Booking
          </p>
          <h1 className="text-3xl md:text-4xl font-black text-gray-900">
            Explore Salons
          </h1>
          <p className="text-gray-500 mt-2 text-sm sm:text-base">
            Find the finest parlors in your city, compare services and prices, and reserve your chair online.
          </p>
        </div>

        {/* Search, Filter & Sort Toolbar */}
        <div className="bg-white rounded-3xl shadow-sm border border-gray-200 p-5 md:p-6 mb-8">
          
          {/* Top Row: Keyword Search + City Dropdown + Sort Selector */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3 sm:gap-4">

            {/* Keyword Search (5 cols) */}
            <div className="lg:col-span-5 relative flex items-center">
              <Search className="absolute left-4 text-gray-400" size={18} />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => updateFilter('search', e.target.value)}
                placeholder="Search by salon name, area, or address..."
                className="w-full pl-11 pr-10 py-3 bg-gray-50 border border-gray-200 rounded-xl text-gray-800 text-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:bg-white transition"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => updateFilter('search', '')}
                  className="absolute right-3 text-gray-400 hover:text-gray-600 p-1"
                  aria-label="Clear search input"
                >
                  <X size={15} />
                </button>
              )}
            </div>

            {/* City Dropdown Filter (3 cols) */}
            <div className="lg:col-span-3 relative flex items-center">
              <MapPin className="absolute left-4 text-orange-500 pointer-events-none" size={18} />
              <select
                value={selectedCity}
                onChange={(e) => updateFilter('city', e.target.value)}
                className="w-full pl-11 pr-8 py-3 bg-gray-50 border border-gray-200 rounded-xl text-gray-800 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500 focus:bg-white transition appearance-none cursor-pointer"
              >
                <option value="ALL">All Cities</option>
                {availableCities.map((city) => (
                  <option key={city} value={city}>
                    {city}
                  </option>
                ))}
              </select>
            </div>

            {/* Sort Dropdown (3 cols) */}
            <div className="lg:col-span-3 relative flex items-center">
              <ArrowUpDown className="absolute left-4 text-gray-400 pointer-events-none" size={16} />
              <select
                value={sortBy}
                onChange={(e) => updateFilter('sort', e.target.value)}
                className="w-full pl-11 pr-8 py-3 bg-gray-50 border border-gray-200 rounded-xl text-gray-800 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500 focus:bg-white transition appearance-none cursor-pointer"
              >
                <option value="FEATURED">Sort: Featured</option>
                <option value="PRICE_ASC">Price: Low to High</option>
                <option value="PRICE_DESC">Price: High to Low</option>
                <option value="RATING_DESC">Rating: Highest First</option>
              </select>
            </div>

            {/* Reset Button (1 col) */}
            <div className="lg:col-span-1 flex items-center">
              <button
                type="button"
                onClick={handleResetFilters}
                disabled={!isFiltered}
                className={`w-full py-3 px-3 rounded-xl font-medium text-xs flex items-center justify-center gap-1.5 border transition ${
                  isFiltered
                    ? 'border-gray-300 text-gray-700 hover:bg-gray-100 cursor-pointer'
                    : 'border-gray-200 text-gray-300 cursor-not-allowed bg-gray-50'
                }`}
                title="Reset all filters"
              >
                <RotateCcw size={14} />
                <span className="lg:hidden">Reset</span>
              </button>
            </div>

          </div>

          {/* Service Category Tabs */}
          <div className="mt-5 pt-5 border-t border-gray-100">
            <div className="flex items-center gap-2 mb-3">
              <Scissors size={15} className="text-orange-500" />
              <span className="text-xs font-bold text-gray-600 uppercase tracking-wider">
                Filter by Service Category:
              </span>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => updateFilter('category', 'ALL')}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                  selectedCategory === 'ALL'
                    ? 'bg-orange-500 text-white shadow-xs'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                All Services
              </button>

              {categories.map((cat) => {
                const isSelected = selectedCategory.toLowerCase() === cat.name.toLowerCase()
                return (
                  <button
                    key={cat.name}
                    type="button"
                    onClick={() => updateFilter('category', isSelected ? 'ALL' : cat.name)}
                    className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer flex items-center gap-1.5 ${
                      isSelected
                        ? 'bg-orange-500 text-white shadow-xs'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    <span>{cat.name}</span>
                    {isSelected && <X size={12} />}
                  </button>
                )
              })}
            </div>
          </div>

          {/* Results Summary & Active Pills */}
          {!loading && !error && (
            <div className="mt-5 pt-4 border-t border-gray-100 flex flex-wrap items-center justify-between gap-3 text-xs text-gray-500">
              <div className="flex items-center gap-2">
                <SlidersHorizontal size={14} className="text-orange-500" />
                <span>
                  Showing <strong className="text-gray-900">{filteredAndSortedSalons.length}</strong> of{' '}
                  <strong className="text-gray-900">{salons.length}</strong> salons
                </span>
              </div>

              {/* Badges for active filters */}
              {isFiltered && (
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-gray-400">Active filters:</span>
                  {searchQuery && (
                    <span className="inline-flex items-center gap-1 bg-orange-50 text-orange-700 px-2.5 py-0.5 rounded-full font-medium">
                      "{searchQuery}"
                      <button onClick={() => updateFilter('search', '')} className="hover:text-orange-900 cursor-pointer">
                        <X size={11} />
                      </button>
                    </span>
                  )}
                  {selectedCity !== 'ALL' && (
                    <span className="inline-flex items-center gap-1 bg-orange-50 text-orange-700 px-2.5 py-0.5 rounded-full font-medium">
                      City: {selectedCity}
                      <button onClick={() => updateFilter('city', 'ALL')} className="hover:text-orange-900 cursor-pointer">
                        <X size={11} />
                      </button>
                    </span>
                  )}
                  {selectedCategory !== 'ALL' && (
                    <span className="inline-flex items-center gap-1 bg-orange-50 text-orange-700 px-2.5 py-0.5 rounded-full font-medium">
                      Service: {selectedCategory}
                      <button onClick={() => updateFilter('category', 'ALL')} className="hover:text-orange-900 cursor-pointer">
                        <X size={11} />
                      </button>
                    </span>
                  )}
                  {sortBy !== 'FEATURED' && (
                    <span className="inline-flex items-center gap-1 bg-orange-50 text-orange-700 px-2.5 py-0.5 rounded-full font-medium">
                      Sorted
                      <button onClick={() => updateFilter('sort', 'FEATURED')} className="hover:text-orange-900 cursor-pointer">
                        <X size={11} />
                      </button>
                    </span>
                  )}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Loading State: Skeleton Cards */}
        {loading && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {[1, 2, 3, 4, 5, 6].map((placeholder) => (
              <div
                key={placeholder}
                className="bg-white rounded-2xl overflow-hidden border border-gray-200 animate-pulse"
              >
                <div className="h-52 bg-gray-200" />
                <div className="p-5 space-y-3">
                  <div className="h-5 bg-gray-200 rounded w-3/4" />
                  <div className="h-4 bg-gray-100 rounded w-1/2" />
                  <div className="pt-4 border-t border-gray-100 flex justify-between items-center">
                    <div className="h-6 bg-gray-200 rounded w-1/4" />
                    <div className="h-9 bg-gray-200 rounded w-1/3" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Error State */}
        {!loading && error && (
          <div className="bg-red-50 border border-red-200 text-red-700 rounded-3xl p-8 text-center max-w-xl mx-auto my-12">
            <AlertCircle className="mx-auto mb-3 text-red-500" size={36} />
            <h3 className="text-lg font-bold mb-1">Failed to Load Salons</h3>
            <p className="text-sm text-red-600 mb-5">{error}</p>
            <button
              onClick={fetchSalons}
              className="bg-red-600 hover:bg-red-700 text-white font-medium px-6 py-2.5 rounded-xl text-sm transition cursor-pointer"
            >
              Try Again
            </button>
          </div>
        )}

        {/* Empty State */}
        {!loading && !error && filteredAndSortedSalons.length === 0 && (
          <div className="bg-white rounded-3xl border border-gray-200 p-12 text-center max-w-lg mx-auto my-12 shadow-sm">
            <div className="w-16 h-16 bg-orange-50 text-orange-500 rounded-full flex items-center justify-center mx-auto mb-4">
              <Search size={30} />
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">No Salons Match Your Filters</h3>
            <p className="text-gray-500 text-sm mb-6 leading-relaxed">
              {isFiltered
                ? `No salons found${searchQuery ? ` matching "${searchQuery}"` : ''}${
                    selectedCity !== 'ALL' ? ` in ${selectedCity}` : ''
                  }${selectedCategory !== 'ALL' ? ` offering "${selectedCategory}"` : ''}. Try broadening your search or resetting filters.`
                : 'No salons are currently listed in the database. Please check back later.'}
            </p>
            {isFiltered && (
              <button
                type="button"
                onClick={handleResetFilters}
                className="bg-orange-500 hover:bg-orange-600 text-white font-bold px-6 py-3 rounded-xl text-sm transition cursor-pointer"
              >
                Reset All Filters
              </button>
            )}
          </div>
        )}

        {/* Salons Grid */}
        {!loading && !error && filteredAndSortedSalons.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {filteredAndSortedSalons.map((salon) => (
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
                image={salon.images?.[0] || '/images/salon-placeholder.png'}
                images={salon.images || []}
                services={salon.services || []}
              />
            ))}
          </div>
        )}

      </div>
    </div>
  )
}

export default ExploreSalons

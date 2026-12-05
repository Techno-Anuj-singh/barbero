import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Search, MapPin } from 'lucide-react'

function SearchBar() {
  const [query, setQuery] = useState('')
  const navigate = useNavigate()

  const handleSearch = (e) => {
    e.preventDefault()
    const trimmed = query.trim()
    if (trimmed) {
      navigate(`/explore?search=${encodeURIComponent(trimmed)}`)
    } else {
      navigate('/explore')
    }
  }

  return (
    <section className="bg-gray-100 px-6 py-12">
      <div className="max-w-4xl mx-auto">

        <h2 className="text-2xl font-bold text-gray-900 text-center mb-2">
          Find Salons Near You
        </h2>

        <p className="text-gray-500 text-center mb-8">
          Search by salon name, city, or location.
        </p>

        <form
          onSubmit={handleSearch}
          className="bg-white rounded-xl shadow-md p-3 flex flex-col md:flex-row gap-3"
        >
          <div className="flex items-center gap-3 flex-1 px-3">
            <MapPin className="text-orange-500 shrink-0" size={22} />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Enter salon name, city, or area..."
              className="w-full outline-none py-3 text-gray-700 placeholder-gray-400"
            />
          </div>

          <button
            type="submit"
            className="bg-orange-500 hover:bg-orange-600 text-white px-7 py-3 rounded-lg flex items-center justify-center gap-2 font-medium transition cursor-pointer"
          >
            <Search size={18} />
            Search
          </button>
        </form>

      </div>
    </section>
  )
}

export default SearchBar

import { Link } from 'react-router-dom'
import { Scissors, Home } from 'lucide-react'

function NotFound() {
  return (
    <div className="min-h-[70vh] bg-gray-50 flex items-center justify-center px-6 py-16">
      <div className="max-w-md w-full bg-white border border-gray-200 rounded-3xl p-8 md:p-12 text-center shadow-sm">
        <div className="w-16 h-16 bg-orange-50 text-orange-500 rounded-full flex items-center justify-center mx-auto mb-5">
          <Scissors size={32} className="rotate-45" />
        </div>

        <span className="text-4xl font-black text-gray-900 block">404</span>
        <h1 className="text-xl font-bold text-gray-800 mt-2">
          Page Not Found
        </h1>

        <p className="text-gray-500 text-sm mt-2 mb-8 leading-relaxed">
          The page you're looking for doesn't exist or may have been moved. Let's get you back to booking!
        </p>

        <div className="flex flex-col sm:flex-row gap-3">
          <Link
            to="/"
            className="flex-1 bg-gray-900 hover:bg-gray-800 text-white font-bold py-3 px-5 rounded-xl text-sm transition flex items-center justify-center gap-2"
          >
            <Home size={16} />
            <span>Home</span>
          </Link>

          <Link
            to="/explore"
            className="flex-1 bg-orange-500 hover:bg-orange-600 text-white font-bold py-3 px-5 rounded-xl text-sm transition flex items-center justify-center gap-2"
          >
            <span>Explore Salons</span>
          </Link>
        </div>
      </div>
    </div>
  )
}

export default NotFound


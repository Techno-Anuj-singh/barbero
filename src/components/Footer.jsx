import { Link } from 'react-router-dom'
import {
  ShieldCheck,
  Calendar,
  ArrowRight
} from 'lucide-react'

function Footer() {
  return (
    <footer className="bg-gray-950 text-gray-300 pt-16 pb-12 border-t border-gray-900">
      <div className="max-w-7xl mx-auto px-6">

        {/* Top Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 mb-12">

          {/* Column 1: Brand & Bio (2 cols on lg) */}
          <div className="lg:col-span-2 space-y-4">
            <Link to="/" className="inline-block">
              <h2 className="text-2xl font-black tracking-wide text-white">
                BARBER<span className="text-orange-500">O</span>
              </h2>
            </Link>

            <p className="text-orange-400 text-xs font-semibold uppercase tracking-wider">
              Find Your Style. Book Your Barber.
            </p>

            <p className="text-gray-400 text-sm leading-relaxed max-w-sm">
              Barbero is the modern salon discovery and appointment booking platform. Discover top-rated groomers, compare prices, and reserve your time slot with zero waiting time.
            </p>

            <div className="pt-2 flex items-center gap-3 text-xs text-gray-400">
              <span className="flex items-center gap-1.5 bg-gray-900 px-3 py-1.5 rounded-lg border border-gray-800">
                <ShieldCheck size={14} className="text-orange-500" />
                Verified Partners
              </span>
              <span className="flex items-center gap-1.5 bg-gray-900 px-3 py-1.5 rounded-lg border border-gray-800">
                <Calendar size={14} className="text-orange-500" />
                Instant Booking
              </span>
            </div>
          </div>

          {/* Column 2: Quick Links */}
          <div className="space-y-3">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider">
              Quick Links
            </h3>
            <ul className="space-y-2 text-sm text-gray-400">
              <li>
                <Link to="/" className="hover:text-orange-400 transition">
                  Home
                </Link>
              </li>
              <li>
                <Link to="/explore" className="hover:text-orange-400 transition">
                  Explore Salons
                </Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-orange-400 transition">
                  About Barbero
                </Link>
              </li>
              <li>
                <Link to="/explore?category=Haircut" className="hover:text-orange-400 transition">
                  Haircut Services
                </Link>
              </li>
              <li>
                <Link to="/explore?category=Beard" className="hover:text-orange-400 transition">
                  Beard Styling
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Customer Portal */}
          <div className="space-y-3">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider">
              Customers
            </h3>
            <ul className="space-y-2 text-sm text-gray-400">
              <li>
                <Link to="/my-appointments" className="hover:text-orange-400 transition">
                  My Appointments
                </Link>
              </li>
              <li>
                <Link to="/dashboard" className="hover:text-orange-400 transition">
                  Customer Dashboard
                </Link>
              </li>
              <li>
                <Link to="/login" className="hover:text-orange-400 transition">
                  Sign In
                </Link>
              </li>
              <li>
                <Link to="/register" className="hover:text-orange-400 transition">
                  Create Account
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 4: Salon Partners */}
          <div className="space-y-3">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider">
              For Salon Owners
            </h3>
            <ul className="space-y-2 text-sm text-gray-400">
              <li>
                <Link to="/register" className="hover:text-orange-400 transition flex items-center gap-1">
                  <span>List Your Salon</span>
                  <ArrowRight size={12} />
                </Link>
              </li>
              <li>
                <span className="text-gray-500">Partner Dashboard (Soon)</span>
              </li>
              <li>
                <span className="text-gray-500">Slot Management</span>
              </li>
              <li>
                <span className="text-gray-500">Community Support</span>
              </li>
            </ul>
          </div>

        </div>

        {/* Bottom Bar */}
        <div className="pt-8 border-t border-gray-900 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-gray-500">
          <p>
            © {new Date().getFullYear()} BARBERO. Built with care for premium grooming.
          </p>

          <div className="flex items-center gap-6">
            <Link to="/about" className="hover:text-gray-400 transition">
              Privacy Policy
            </Link>
            <Link to="/about" className="hover:text-gray-400 transition">
              Terms of Service
            </Link>
            <span className="flex items-center gap-1">
              Find Your Style. Book Your Barber.
            </span>
          </div>
        </div>

      </div>
    </footer>
  )
}

export default Footer



import { Link } from 'react-router-dom'
import {
  User,
  Mail,
  Phone,
  CalendarDays,
  Scissors,
  ArrowRight,
  ClipboardList,
  Settings
} from 'lucide-react'

function Profile() {
  const storedUser =
    localStorage.getItem('barberoUser') ||
    sessionStorage.getItem('barberoUser')

  let user = {}

  try {
    user = storedUser ? JSON.parse(storedUser) : {}
  } catch {
    user = {}
  }

  const isBarber = user.role === 'barber'

  const joinedDate = user.createdAt
    ? new Date(user.createdAt).toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'long',
        year: 'numeric'
      })
    : 'Not available'

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-5">
      <div className="max-w-4xl mx-auto">

        {/* Profile Header */}
        <div className="mb-8">
          <p className="text-sm font-semibold text-orange-500 uppercase tracking-wider">
            My Account
          </p>
          <h1 className="text-3xl md:text-4xl font-extrabold text-gray-900 mt-2">
            My Profile
          </h1>
          <p className="text-gray-500 mt-2">
            Manage your personal information and Barbero account.
          </p>
        </div>

        {/* Profile Information */}
        <div className="bg-white rounded-3xl border border-gray-200 shadow-sm overflow-hidden">
          <div className="bg-gradient-to-r from-orange-500 to-orange-400 p-8 text-white">
            <div className="flex items-center gap-5">
              <div className="w-16 h-16 rounded-2xl bg-white/20 flex items-center justify-center">
                <User size={34} />
              </div>

              <div>
                <h2 className="text-2xl font-bold">
                  {user.name || 'Barbero User'}
                </h2>
                <p className="text-white/90 mt-1">
                  {isBarber ? 'Salon Owner' : 'Customer'}
                </p>
              </div>
            </div>
          </div>

          <div className="p-6 md:p-8">
            <h3 className="text-lg font-bold text-gray-900 mb-6">
              Personal Information
            </h3>

            <div className="grid md:grid-cols-2 gap-6">

              <div className="flex items-start gap-3">
                <Mail className="text-orange-500 mt-1" size={20} />
                <div>
                  <p className="text-xs text-gray-400 uppercase font-semibold">
                    Email Address
                  </p>
                  <p className="text-gray-800 font-medium mt-1 break-all">
                    {user.email || 'Not available'}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Phone className="text-orange-500 mt-1" size={20} />
                <div>
                  <p className="text-xs text-gray-400 uppercase font-semibold">
                    Phone Number
                  </p>
                  <p className="text-gray-800 font-medium mt-1">
                    {user.phone || 'Not available'}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <User className="text-orange-500 mt-1" size={20} />
                <div>
                  <p className="text-xs text-gray-400 uppercase font-semibold">
                    Account Type
                  </p>
                  <p className="text-gray-800 font-medium mt-1">
                    {isBarber ? 'Salon Owner' : 'Customer'}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <CalendarDays className="text-orange-500 mt-1" size={20} />
                <div>
                  <p className="text-xs text-gray-400 uppercase font-semibold">
                    Member Since
                  </p>
                  <p className="text-gray-800 font-medium mt-1">
                    {joinedDate}
                  </p>
                </div>
              </div>

            </div>
          </div>
        </div>

        {/* Account Actions */}
        <div className="mt-8">
          <h3 className="text-xl font-bold text-gray-900 mb-4">
            Your Barbero Account
          </h3>

          <div className="grid md:grid-cols-2 gap-5">

            {isBarber ? (
              <Link
                to="/salon-dashboard"
                className="bg-white border border-gray-200 rounded-2xl p-6 hover:border-orange-400 hover:shadow-md transition group"
              >
                <div className="flex justify-between items-center">
                  <div className="w-12 h-12 bg-orange-50 rounded-xl flex items-center justify-center">
                    <Scissors className="text-orange-500" size={24} />
                  </div>
                  <ArrowRight className="text-gray-400 group-hover:text-orange-500" />
                </div>

                <h4 className="text-lg font-bold text-gray-900 mt-5">
                  My Salon Dashboard
                </h4>
                <p className="text-sm text-gray-500 mt-2">
                  Manage your salons, appointments and salon information.
                </p>
              </Link>
            ) : (
              <Link
                to="/dashboard"
                className="bg-white border border-gray-200 rounded-2xl p-6 hover:border-orange-400 hover:shadow-md transition group"
              >
                <div className="flex justify-between items-center">
                  <div className="w-12 h-12 bg-orange-50 rounded-xl flex items-center justify-center">
                    <ClipboardList className="text-orange-500" size={24} />
                  </div>
                  <ArrowRight className="text-gray-400 group-hover:text-orange-500" />
                </div>

                <h4 className="text-lg font-bold text-gray-900 mt-5">
                  Check Your Appointments
                </h4>
                <p className="text-sm text-gray-500 mt-2">
                  View your bookings and check their current status.
                </p>
              </Link>
            )}

            <Link
              to="/account-settings"
              className="bg-white border border-gray-200 rounded-2xl p-6 hover:border-orange-400 hover:shadow-md transition group"
            >
              <div className="flex justify-between items-center">
                <div className="w-12 h-12 bg-gray-100 rounded-xl flex items-center justify-center">
                  <Settings className="text-gray-600" size={24} />
                </div>
                <ArrowRight className="text-gray-400 group-hover:text-orange-500" />
              </div>

              <h4 className="text-lg font-bold text-gray-900 mt-5">
                Account Management
              </h4>
              <p className="text-sm text-gray-500 mt-2">
                Visit your dashboard to manage your account activities.
              </p>
            </Link>

          </div>
        </div>

      </div>
    </div>
  )
}

export default Profile

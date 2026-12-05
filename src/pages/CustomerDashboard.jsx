import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  User,
  Calendar,
  Heart,
  Settings,
  Shield,
  Clock,
  MapPin,
  Scissors,
  CheckCircle2,
  Bell,
  Phone,
  Mail,
  ArrowRight,
  Sparkles,
  LogOut
} from 'lucide-react'
import API from '../api/axios'
import SalonCard from '../components/SalonCard'
import { getFavorites } from '../utils/favorites'

function CustomerDashboard() {
  const navigate = useNavigate()
  const [activeTab, setActiveTab] = useState('appointments') // 'appointments', 'favorites', 'settings', 'security'

  // Customer Credentials (synced from localStorage or defaults)
  const [phone, setPhone] = useState('')
  const [email, setEmail] = useState('')
  const [name, setName] = useState('Valued Customer')
  const [city, setCity] = useState('Aligarh')

  // Real Appointments State
  const [appointments, setAppointments] = useState([])
  const [loadingAppointments, setLoadingAppointments] = useState(false)
  const [appointmentsError, setAppointmentsError] = useState('')

  // Favorite Salons State
  const [favoriteSalons, setFavoriteSalons] = useState([])
  const [loadingFavorites, setLoadingFavorites] = useState(false)

  // Settings State
  const [smsNotifications, setSmsNotifications] = useState(true)
  const [emailNotifications, setEmailNotifications] = useState(true)
  const [savedSettingsMsg, setSavedSettingsMsg] = useState('')

  // Load customer credentials & fetch their data
  useEffect(() => {
    const savedPhone = localStorage.getItem('barbero_customer_phone') || ''
    const savedEmail = localStorage.getItem('barbero_customer_email') || ''
    const savedName = localStorage.getItem('barbero_customer_name') || ''

    if (savedPhone) setPhone(savedPhone)
    if (savedEmail) setEmail(savedEmail)
    if (savedName) setName(savedName)

    const token =
      localStorage.getItem('barberoToken') ||
      sessionStorage.getItem('barberoToken')

    if (token) {
      fetchCustomerAppointments()
    }

    fetchFavoriteSalons()

    const handleFavSync = () => {
      fetchFavoriteSalons()
    }
    window.addEventListener('barbero_favorites_updated', handleFavSync)
    return () => window.removeEventListener('barbero_favorites_updated', handleFavSync)
  }, [])

  const fetchCustomerAppointments = async () => {
  try {
    setLoadingAppointments(true)
    setAppointmentsError('')

    const response = await API.get('/appointments/my-appointments')

    setAppointments(response.data.appointments || [])
  } catch (error) {
    setAppointmentsError(
      error.response?.data?.message ||
      'Failed to load appointments. Please try again.'
    )
  } finally {
    setLoadingAppointments(false)
  }
}

  const fetchFavoriteSalons = async () => {
    try {
      setLoadingFavorites(true)
      const favIds = getFavorites()
      if (favIds.length === 0) {
        setFavoriteSalons([])
        return
      }
      const response = await API.get('/salons')
      const allSalons = response.data.salons || []
      const matched = allSalons.filter((s) => favIds.includes(s._id))
      setFavoriteSalons(matched)
    } catch (err) {
      console.error('Failed to fetch favorite salons:', err)
    } finally {
      setLoadingFavorites(false)
    }
  }

  const handleLinkBookings = (e) => {
    e.preventDefault()
    if (!phone.trim() || !email.trim()) return

    localStorage.setItem('barbero_customer_phone', phone.trim())
    localStorage.setItem('barbero_customer_email', email.trim().toLowerCase())
    if (name.trim()) localStorage.setItem('barbero_customer_name', name.trim())

    fetchCustomerAppointments()
  }

  const handleSaveSettings = (e) => {
    e.preventDefault()
    if (name.trim()) localStorage.setItem('barbero_customer_name', name.trim())
    setSavedSettingsMsg('Preferences saved successfully!')
    setTimeout(() => setSavedSettingsMsg(''), 3000)
  }

  // Derived Metrics
  const upcomingAppointments = appointments.filter(
    (a) => a.status === 'Confirmed' || a.status === 'Pending'
  )
  const pastAppointments = appointments.filter(
    (a) => a.status === 'Cancelled' || a.status === 'Rejected'
  )

  const handleLogout = () => {
  // Clear authentication data
  localStorage.removeItem('barberoToken')
  localStorage.removeItem('barberoUser')
  sessionStorage.removeItem('barberoToken')
  sessionStorage.removeItem('barberoUser')

  // Clear customer-linked information
  localStorage.removeItem('barbero_customer_phone')
  localStorage.removeItem('barbero_customer_email')
  localStorage.removeItem('barbero_customer_name')

  // Redirect to login
  navigate('/login', { replace: true })
}
  return (
    <div className="min-h-screen bg-gray-50 py-10 px-6">
      <div className="max-w-6xl mx-auto">

        {/* Dashboard Profile Banner */}
        <div className="bg-white rounded-3xl border border-gray-200 shadow-sm p-6 md:p-8 mb-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">

            <div className="flex items-center gap-5">
              <div className="w-18 h-18 rounded-2xl bg-orange-500 text-white flex items-center justify-center text-2xl font-bold shadow-md shadow-orange-100">
                {name.charAt(0).toUpperCase() || 'B'}
              </div>

              <div>
                <div className="flex items-center gap-2">
                  <h1 className="text-2xl md:text-3xl font-extrabold text-gray-900">
                    {name}
                  </h1>
                  <span className="text-xs bg-orange-50 text-orange-600 font-semibold px-2.5 py-1 rounded-full">
                    Member
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-4 text-xs text-gray-500 mt-2">
                  {email ? (
                    <span className="flex items-center gap-1.5">
                      <Mail size={14} className="text-orange-500" />
                      {email}
                    </span>
                  ) : (
                    <span className="text-gray-400">No email linked</span>
                  )}

                  {phone ? (
                    <span className="flex items-center gap-1.5">
                      <Phone size={14} className="text-orange-500" />
                      {phone}
                    </span>
                  ) : (
                    <span className="text-gray-400">No phone linked</span>
                  )}

                  <span className="flex items-center gap-1.5">
                    <MapPin size={14} className="text-orange-500" />
                    {city}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-3 flex-wrap">
             <Link
              to="/explore"
              className="bg-orange-500 hover:bg-orange-600 text-white font-bold py-3 px-5 rounded-xl text-sm transition shadow-sm hover:shadow-orange-200 flex items-center gap-2"
             >
              <Scissors size={16} />
              Book Salon
             </Link>

             <button
               type="button"
               onClick={handleLogout}
               className="bg-red-50 hover:bg-red-100 text-red-600 border border-red-200 font-bold py-3 px-5 rounded-xl text-sm transition flex items-center gap-2 cursor-pointer"
             >
               <LogOut size={16} />
               Logout
             </button>
          </div>

          </div>

          {/* Quick Stats Grid */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-8 pt-6 border-t border-gray-100">
            <div className="p-4 bg-gray-50 rounded-2xl border border-gray-100">
              <span className="text-xs text-gray-500 uppercase tracking-wider block">
                Total Bookings
              </span>
              <strong className="text-2xl font-extrabold text-gray-900 mt-1 block">
                {appointments.length}
              </strong>
            </div>

            <div className="p-4 bg-orange-50/60 rounded-2xl border border-orange-100">
              <span className="text-xs text-orange-700 uppercase tracking-wider block">
                Upcoming
              </span>
              <strong className="text-2xl font-extrabold text-orange-600 mt-1 block">
                {upcomingAppointments.length}
              </strong>
            </div>

            <div className="p-4 bg-gray-50 rounded-2xl border border-gray-100">
              <span className="text-xs text-gray-500 uppercase tracking-wider block">
                Favorite Salons
              </span>
              <strong className="text-2xl font-extrabold text-gray-900 mt-1 block">
                {favoriteSalons.length}
              </strong>
            </div>

            <div className="p-4 bg-gray-50 rounded-2xl border border-gray-100">
              <span className="text-xs text-gray-500 uppercase tracking-wider block">
                Active City
              </span>
              <strong className="text-xl font-extrabold text-gray-900 mt-1 block truncate">
                {city}
              </strong>
            </div>
          </div>
        </div>

        {/* Dashboard Tabs & Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">

          {/* Left Column (3 cols): Sidebar Tabs */}
          <div className="lg:col-span-3 space-y-2">
            <button
              onClick={() => setActiveTab('appointments')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-sm font-semibold transition cursor-pointer text-left ${
                activeTab === 'appointments'
                  ? 'bg-gray-900 text-white shadow-sm'
                  : 'bg-white text-gray-700 border border-gray-200 hover:bg-gray-100'
              }`}
            >
              <Calendar size={18} className={activeTab === 'appointments' ? 'text-orange-400' : 'text-gray-400'} />
              <span>Appointments</span>
            </button>

            <button
              onClick={() => setActiveTab('favorites')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-sm font-semibold transition cursor-pointer text-left ${
                activeTab === 'favorites'
                  ? 'bg-gray-900 text-white shadow-sm'
                  : 'bg-white text-gray-700 border border-gray-200 hover:bg-gray-100'
              }`}
            >
              <Heart size={18} className={activeTab === 'favorites' ? 'text-orange-400' : 'text-gray-400'} />
              <span>Favorite Salons ({favoriteSalons.length})</span>
            </button>

            <button
              onClick={() => setActiveTab('settings')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-sm font-semibold transition cursor-pointer text-left ${
                activeTab === 'settings'
                  ? 'bg-gray-900 text-white shadow-sm'
                  : 'bg-white text-gray-700 border border-gray-200 hover:bg-gray-100'
              }`}
            >
              <Settings size={18} className={activeTab === 'settings' ? 'text-orange-400' : 'text-gray-400'} />
              <span>Profile Settings</span>
            </button>

            <button
              onClick={() => setActiveTab('security')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-sm font-semibold transition cursor-pointer text-left ${
                activeTab === 'security'
                  ? 'bg-gray-900 text-white shadow-sm'
                  : 'bg-white text-gray-700 border border-gray-200 hover:bg-gray-100'
              }`}
            >
              <Shield size={18} className={activeTab === 'security' ? 'text-orange-400' : 'text-gray-400'} />
              <span>Security</span>
            </button>
          </div>

          {/* Right Column (9 cols): Active Tab Content */}
          <div className="lg:col-span-9">

            {/* TAB 1: APPOINTMENTS */}
            {activeTab === 'appointments' && (
              <div className="space-y-6">

                {/* Link Bookings Form if phone/email not provided */}
                {(!phone || !email) && (
                  <div className="bg-white p-6 md:p-8 rounded-3xl border border-gray-200 shadow-sm">
                    <div className="flex items-center gap-3 mb-2">
                      <Sparkles className="text-orange-500" size={20} />
                      <h3 className="text-lg font-bold text-gray-900">
                        Link Your Salon Bookings
                      </h3>
                    </div>
                    <p className="text-xs text-gray-500 mb-6">
                      Enter the mobile number and email you used when booking to load your appointments in this dashboard.
                    </p>

                    <form onSubmit={handleLinkBookings} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-semibold text-gray-600 mb-1">
                          Phone Number
                        </label>
                        <input
                          type="tel"
                          maxLength={10}
                          placeholder="10-digit phone"
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl text-sm"
                          required
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-gray-600 mb-1">
                          Email Address
                        </label>
                        <input
                          type="email"
                          placeholder="Email address"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl text-sm"
                          required
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <button
                          type="submit"
                          className="bg-orange-500 hover:bg-orange-600 text-white font-bold py-3 px-6 rounded-xl text-sm transition"
                        >
                          Sync My Bookings
                        </button>
                      </div>
                    </form>
                  </div>
                )}

                {/* Upcoming Appointments Section */}
                <div className="bg-white p-6 md:p-8 rounded-3xl border border-gray-200 shadow-sm">
                  <div className="flex items-center justify-between mb-6">
                    <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                      <Clock size={19} className="text-orange-500" />
                      Upcoming Appointments ({upcomingAppointments.length})
                    </h2>
                    <Link
                      to="/my-appointments"
                      className="text-xs font-semibold text-orange-500 hover:text-orange-600"
                    >
                      Manage All →
                    </Link>
                  </div>

                  {loadingAppointments ? (
                    <p className="text-gray-400 text-sm py-4">Loading your bookings...</p>
                  ) : upcomingAppointments.length > 0 ? (
                    <div className="space-y-4">
                      {upcomingAppointments.map((app) => (
                        <div
                          key={app._id}
                          className="p-5 rounded-2xl border border-gray-200 bg-gray-50/50 flex flex-col sm:flex-row justify-between sm:items-center gap-4 hover:border-orange-500 transition"
                        >
                          <div>
                            <div className="flex items-center gap-2">
                              <h4 className="font-bold text-gray-900 text-base">
                                {app.salon?.name || 'Salon'}
                              </h4>
                              <span className="text-xs bg-emerald-50 text-emerald-600 font-bold px-2.5 py-0.5 rounded-full border border-emerald-200">
                                {app.status}
                              </span>
                            </div>
                            <p className="text-xs text-gray-500 mt-1 flex items-center gap-1.5">
                              <MapPin size={13} className="text-orange-500" />
                              {app.salon?.address}, {app.salon?.city}
                            </p>
                            <p className="text-xs text-gray-700 font-medium mt-2 flex items-center gap-3">
                              <span>Service: <strong>{app.serviceName}</strong></span>
                              <span>•</span>
                              <span>Price: <strong>₹{app.price}</strong></span>
                            </p>
                          </div>

                          <div className="text-right sm:border-l sm:pl-6 border-gray-200">
                            <span className="text-xs text-gray-400 block">Date & Time</span>
                            <span className="font-bold text-gray-900 text-sm block mt-0.5">
                              {app.appointmentDate}
                            </span>
                            <span className="text-xs text-orange-600 font-semibold block">
                              {app.appointmentTime}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-8">
                      <p className="text-gray-500 text-sm">No upcoming appointments scheduled.</p>
                      <Link
                        to="/explore"
                        className="inline-block mt-3 text-sm font-bold text-orange-500 hover:text-orange-600"
                      >
                        Explore Salons & Book Now
                      </Link>
                    </div>
                  )}
                </div>

                {/* Appointment History Section */}
                <div className="bg-white p-6 md:p-8 rounded-3xl border border-gray-200 shadow-sm">
                  <h2 className="text-xl font-bold text-gray-900 mb-4">
                    Booking History ({pastAppointments.length})
                  </h2>

                  {pastAppointments.length > 0 ? (
                    <div className="space-y-3">
                      {pastAppointments.map((app) => (
                        <div
                          key={app._id}
                          className="p-4 rounded-xl border border-gray-100 bg-white flex justify-between items-center text-xs"
                        >
                          <div>
                            <strong className="text-gray-900 block">{app.salon?.name || 'Salon'}</strong>
                            <span className="text-gray-500">{app.serviceName} • {app.appointmentDate}</span>
                          </div>
                          <span className="bg-gray-100 text-gray-600 px-2.5 py-1 rounded-full font-semibold">
                            {app.status}
                          </span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-gray-400 text-sm py-2">No cancelled or past appointments found.</p>
                  )}
                </div>

              </div>
            )}

            {/* TAB 2: FAVORITE SALONS */}
            {activeTab === 'favorites' && (
              <div className="bg-white p-6 md:p-8 rounded-3xl border border-gray-200 shadow-sm">
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <h2 className="text-xl font-bold text-gray-900">Your Favorite Salons</h2>
                    <p className="text-xs text-gray-500 mt-1">
                      Salons you book frequently or have saved for later.
                    </p>
                  </div>
                  <Link
                    to="/explore"
                    className="text-xs font-bold text-orange-500 hover:text-orange-600 flex items-center gap-1"
                  >
                    <span>Browse All</span>
                    <ArrowRight size={13} />
                  </Link>
                </div>

                {loadingFavorites ? (
                  <p className="text-gray-400 text-sm py-6">Loading favorite salons...</p>
                ) : favoriteSalons.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {favoriteSalons.map((salon) => (
                      <SalonCard
                        key={salon._id}
                        id={salon._id}
                        name={salon.name}
                        location={`${salon.address}, ${salon.city}`}
                        rating={salon.rating || 'New'}
                        price={
                          salon.services?.length
                            ? Math.min(...salon.services.map((s) => s.price))
                            : 0
                        }
                        image={salon.image}
                        services={salon.services || []}
                      />
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-10 bg-gray-50 rounded-2xl border border-dashed border-gray-200 p-6">
                    <Heart size={36} className="text-orange-400 mx-auto mb-3" />
                    <h3 className="font-bold text-gray-800 text-sm mb-1">
                      No Favorite Salons Saved Yet
                    </h3>
                    <p className="text-xs text-gray-500 max-w-sm mx-auto mb-4">
                      Click the heart icon on any salon card across Barbero to quickly access it from this dashboard.
                    </p>
                    <Link
                      to="/explore"
                      className="inline-block bg-orange-500 hover:bg-orange-600 text-white font-semibold px-5 py-2.5 rounded-xl text-xs transition"
                    >
                      Discover Salons
                    </Link>
                  </div>
                )}
              </div>
            )}

            {/* TAB 3: PROFILE SETTINGS */}
            {activeTab === 'settings' && (
              <div className="bg-white p-6 md:p-8 rounded-3xl border border-gray-200 shadow-sm">
                <h2 className="text-xl font-bold text-gray-900 mb-1">Profile Details</h2>
                <p className="text-xs text-gray-500 mb-6">
                  Manage your personal information and contact preferences.
                </p>

                {savedSettingsMsg && (
                  <div className="mb-5 p-3.5 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-xs flex items-center gap-2">
                    <CheckCircle2 size={16} className="text-emerald-600" />
                    <span>{savedSettingsMsg}</span>
                  </div>
                )}

                <form onSubmit={handleSaveSettings} className="space-y-5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-gray-700 mb-1">
                        Full Name
                      </label>
                      <input
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl text-sm"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-gray-700 mb-1">
                        Preferred City
                      </label>
                      <input
                        type="text"
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                        className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl text-sm"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-gray-700 mb-1">
                        Email Address
                      </label>
                      <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl text-sm"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-gray-700 mb-1">
                        Mobile Number
                      </label>
                      <input
                        type="tel"
                        maxLength={10}
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl text-sm"
                      />
                    </div>
                  </div>

                  {/* Notification Toggles */}
                  <div className="pt-4 border-t border-gray-100 space-y-3">
                    <h3 className="text-xs font-bold text-gray-900 uppercase tracking-wide">
                      Notification Preferences
                    </h3>

                    <label className="flex items-center justify-between p-3 rounded-xl bg-gray-50 border border-gray-100 cursor-pointer">
                      <div className="flex items-center gap-3">
                        <Bell size={16} className="text-orange-500" />
                        <div>
                          <strong className="text-xs text-gray-800 block">SMS Reminders</strong>
                          <span className="text-[11px] text-gray-500">Receive booking confirmation and appointment slot alerts</span>
                        </div>
                      </div>
                      <input
                        type="checkbox"
                        checked={smsNotifications}
                        onChange={(e) => setSmsNotifications(e.target.checked)}
                        className="w-4 h-4 text-orange-500 rounded"
                      />
                    </label>

                    <label className="flex items-center justify-between p-3 rounded-xl bg-gray-50 border border-gray-100 cursor-pointer">
                      <div className="flex items-center gap-3">
                        <Mail size={16} className="text-orange-500" />
                        <div>
                          <strong className="text-xs text-gray-800 block">Email Receipts</strong>
                          <span className="text-[11px] text-gray-500">Receive instant electronic invoices and booking updates</span>
                        </div>
                      </div>
                      <input
                        type="checkbox"
                        checked={emailNotifications}
                        onChange={(e) => setEmailNotifications(e.target.checked)}
                        className="w-4 h-4 text-orange-500 rounded"
                      />
                    </label>
                  </div>

                  <button
                    type="submit"
                    className="bg-orange-500 hover:bg-orange-600 text-white font-bold py-3 px-6 rounded-xl text-sm transition cursor-pointer"
                  >
                    Save Changes
                  </button>
                </form>
              </div>
            )}

            {/* TAB 4: SECURITY */}
            {activeTab === 'security' && (
              <div className="bg-white p-6 md:p-8 rounded-3xl border border-gray-200 shadow-sm space-y-6">
                <div>
                  <h2 className="text-xl font-bold text-gray-900 mb-1">Security & Account</h2>
                  <p className="text-xs text-gray-500">
                    Manage password credentials and active sessions.
                  </p>
                </div>

                <div className="p-4 bg-orange-50 border border-orange-200 rounded-2xl text-xs text-orange-800 flex items-start gap-2.5">
                  <Shield size={18} className="text-orange-500 shrink-0 mt-0.5" />
                  <div>
                    <strong className="block font-semibold">Account Security Mode</strong>
                    <span>
                      Full password encryption and JWT sessions will sync with your account once the backend authentication service is deployed.
                    </span>
                  </div>
                </div>

                <div className="space-y-4 max-w-md">
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">
                      Current Password
                    </label>
                    <input
                      type="password"
                      placeholder="••••••••"
                      className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl text-sm"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">
                      New Password
                    </label>
                    <input
                      type="password"
                      placeholder="At least 6 characters"
                      className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl text-sm"
                    />
                  </div>

                  <button
                    type="button"
                    onClick={() => alert('Password updates will connect to the backend authentication API.')}
                    className="bg-gray-900 hover:bg-orange-500 text-white font-bold py-3 px-5 rounded-xl text-xs transition cursor-pointer"
                  >
                    Update Password
                  </button>
                </div>

                <div className="pt-6 border-t border-gray-100">
                  <h4 className="text-xs font-bold text-red-600 uppercase tracking-wide mb-2">
                    Danger Zone
                  </h4>
                  <p className="text-xs text-gray-500 mb-4">
                    Clearing your local session will disconnect your linked phone and email from this browser.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      localStorage.removeItem('barbero_customer_phone')
                      localStorage.removeItem('barbero_customer_email')
                      localStorage.removeItem('barbero_customer_name')
                      setPhone('')
                      setEmail('')
                      setName('Valued Customer')
                      setAppointments([])
                      alert('Local credentials cleared.')
                    }}
                    className="bg-red-50 text-red-600 hover:bg-red-100 border border-red-200 text-xs font-bold py-2.5 px-4 rounded-xl transition cursor-pointer"
                  >
                    Clear Local Session
                  </button>
                </div>
              </div>
            )}

          </div>

        </div>

      </div>
    </div>
  )
}

export default CustomerDashboard

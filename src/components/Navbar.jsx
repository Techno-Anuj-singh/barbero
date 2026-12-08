
import { useState, useEffect, useRef } from 'react'
import { scissorAction } from '../utils/scissorEvents'
import {
  Link,
  useLocation,
  useNavigate,
  useSearchParams,
} from 'react-router-dom'

import {
  MapPin,
  Menu,
  X,
  User,
  ChevronDown,
  Check,
  Compass,
} from 'lucide-react'

const POPULAR_CITIES = [
  'All Cities',
  'Aligarh',
  'Delhi NCR',
  'Noida',
  'Lucknow',
]

const NAV_LINKS = [
  { name: 'Home', path: '/' },
  { name: 'Explore Salons', path: '/explore' },
  { name: 'About', path: '/about' },
  { name: 'My Appointments', path: '/my-appointments' },
  { name: 'Dashboard', path: '/dashboard' },
]

function getInitialCity() {
  try {
    return localStorage.getItem('barbero_selected_city') || 'Select Location'
  } catch {
    return 'Select Location'
  }
}

function Navbar() {
  const location = useLocation()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()

  const locationDropdownRef = useRef(null)

  // UI state
  const [menuOpen, setMenuOpen] = useState(false)
  const [isScrolled, setIsScrolled] = useState(false)
  const [hasLinkedAccount, setHasLinkedAccount] = useState(false)
  const [userRole, setUserRole] = useState(() => {
  try {
    const userData =
      localStorage.getItem('barberoUser') ||
      sessionStorage.getItem('barberoUser')

    return userData ? JSON.parse(userData).role : null
  } catch {
    return null
  }
})
  const [locationDropdownOpen, setLocationDropdownOpen] = useState(false)
  const [selectedCity, setSelectedCity] = useState(getInitialCity)

  const isHomePage = location.pathname === '/'

  const navLinks = [
  { name: 'Home', path: '/' },

  ...(userRole === 'barber'
    ? [
        { name: 'About', path: '/about' },
        { name: 'Dashboard', path: '/salon-dashboard' },
        { name: 'Create Salon', path: '/salon-registration' },
      ]
    : userRole === 'customer'
      ? [
          { name: 'Explore Salons', path: '/explore' },
          { name: 'About', path: '/about' },
          { name: 'My Appointments', path: '/my-appointments' },
          { name: 'Dashboard', path: '/dashboard' },
        ]
      : [
          { name: 'Explore Salons', path: '/explore' },
          { name: 'About', path: '/about' },
        ]),
]

  // Dynamic mobile drawer position
  const mobileDrawerTop = isScrolled ? '64px' : '72px'

  // Check active navigation route, including nested routes
  const isLinkActive = (path) => {
    if (path === '/') {
      return location.pathname === '/'
    }

    return (
      location.pathname === path ||
      location.pathname.startsWith(`${path}/`)
    )
  }

  // Scroll detection
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20)
    }

    handleScroll()

    window.addEventListener('scroll', handleScroll, {
      passive: true,
    })

    return () => {
      window.removeEventListener('scroll', handleScroll)
    }
  }, [])

  // Detect logged-in account and role
useEffect(() => {
  const checkAccount = () => {
    const token =
      localStorage.getItem('barberoToken') ||
      sessionStorage.getItem('barberoToken')

    const userData =
      localStorage.getItem('barberoUser') ||
      sessionStorage.getItem('barberoUser')

    let user = null

    try {
      user = userData ? JSON.parse(userData) : null
    } catch {
      user = null
    }

    setHasLinkedAccount(Boolean(token))
    setUserRole(user?.role || null)
  }

  checkAccount()
  window.addEventListener('storage', checkAccount)

  return () => {
    window.removeEventListener('storage', checkAccount)
  }
}, [location.pathname])

  // Restore selected city from URL when a city query is present
  useEffect(() => {
    const cityFromUrl = searchParams.get('city')

    if (cityFromUrl) {
      setSelectedCity(cityFromUrl)

      try {
        localStorage.setItem('barbero_selected_city', cityFromUrl)
      } catch {
        // Continue without local storage if unavailable
      }
    }
  }, [searchParams])

  // Close location dropdown when clicking outside
  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (
        locationDropdownRef.current &&
        !locationDropdownRef.current.contains(event.target)
      ) {
        setLocationDropdownOpen(false)
      }
    }

    document.addEventListener('pointerdown', handleOutsideClick)

    return () => {
      document.removeEventListener('pointerdown', handleOutsideClick)
    }
  }, [])

  // Close menus with Escape and when navigating
  useEffect(() => {
    const handleEscape = (event) => {
      if (event.key === 'Escape') {
        setMenuOpen(false)
        setLocationDropdownOpen(false)
      }
    }

    document.addEventListener('keydown', handleEscape)

    setMenuOpen(false)
    setLocationDropdownOpen(false)

    return () => {
      document.removeEventListener('keydown', handleEscape)
    }
  }, [location.pathname, location.search])

  // Lock body scrolling while the mobile drawer is open
  useEffect(() => {
    if (!menuOpen) return

    const previousOverflow = document.body.style.overflow

    document.body.style.overflow = 'hidden'

    return () => {
      document.body.style.overflow = previousOverflow
    }
  }, [menuOpen])

  // City selection
  const handleCitySelect = (city) => {
    setLocationDropdownOpen(false)
    setMenuOpen(false)

    if (city === 'All Cities') {
      setSelectedCity('Select Location')

      try {
        localStorage.removeItem('barbero_selected_city')
      } catch {
        // Continue without local storage
      }

      navigate('/explore')
      return
    }

    setSelectedCity(city)

    try {
      localStorage.setItem('barbero_selected_city', city)
    } catch {
      // Continue without local storage
    }

    navigate(`/explore?city=${encodeURIComponent(city)}`)
  }

  // Dynamic header theme
  const navClasses = isHomePage
    ? isScrolled
      ? 'bg-gray-950/65 backdrop-blur-2xl border-b border-white/10 shadow-xl py-3 text-white'
      : 'bg-gray-950 border-b border-transparent py-4 text-white'
    : isScrolled
      ? 'bg-white/65 backdrop-blur-2xl border-b border-gray-200/50 shadow-lg py-3 text-gray-900'
      : 'bg-gray-50 border-b border-transparent py-4 text-gray-900'

  const navLinkColor = (active) => {
    if (active) {
      return isHomePage
        ? 'text-orange-400 font-bold'
        : 'text-orange-600 font-bold'
    }

    return isHomePage
      ? 'text-gray-300 hover:text-white'
      : 'text-gray-600 hover:text-gray-950'
  }

  return (
    <>
      <header
        className={`sticky top-0 z-50 w-full transition-all duration-500 ease-in-out ${navClasses}`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between">

          {/* BRAND LOGO */}
          <Link
            to="/"
            className="group inline-flex items-center gap-0.5 shrink-0"
            aria-label="Barbero Home"
          >
            <span
              className={`text-2xl font-black tracking-wider transition-all duration-300 group-hover:tracking-widest ${isHomePage ? 'text-white' : 'text-gray-950'
                }`}
            >
              BARBER
            </span>

            <span className="relative inline-flex items-center justify-center text-2xl font-black text-orange-500 transition-transform duration-300 group-hover:rotate-12 group-hover:scale-110">
              O

              <span className="absolute -top-0.5 -right-1 w-1.5 h-1.5 rounded-full bg-orange-400 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
            </span>
          </Link>

          {/* DESKTOP NAVIGATION */}
          <nav
            className="hidden md:flex items-center gap-5 lg:gap-7 xl:gap-8 text-sm font-medium"
            aria-label="Main navigation"
          >
            {navLinks.map((link) => {
              const active = isLinkActive(link.path)

              return (
                <Link
                  key={link.path}
                  to={link.path}
                  aria-current={active ? 'page' : undefined}
                  onMouseEnter={() => scissorAction('hover')}
                  onMouseLeave={() => scissorAction('leave')}
                  className={`relative py-2 group transition-colors duration-200 ${navLinkColor(active)}`}
                >
                  <span>{link.name}</span>

                  {/* Animated active / hover underline */}
                  <span
                    className={`absolute -bottom-0.5 left-0 h-0.5 rounded-full bg-orange-500 transition-all duration-300 ease-out ${active
                      ? 'w-full'
                      : 'w-0 group-hover:w-full'
                      }`}
                  />
                </Link>
              )
            })}
          </nav>

          {/* RIGHT ACTION AREA */}
          <div className="flex items-center gap-2 sm:gap-3 lg:gap-4">

            {/* LOCATION SELECTOR */}
            <div
              className="relative hidden sm:block"
              ref={locationDropdownRef}
            >
              <button
                type="button"
                onClick={() =>
                  setLocationDropdownOpen((previous) => !previous)
                }
                className={`inline-flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold border transition-all duration-200 ${isHomePage
                  ? 'bg-white/5 border-white/10 hover:bg-white/10 text-gray-200'
                  : 'bg-gray-100 border-gray-200 hover:bg-gray-200 text-gray-700'
                  }`}
                aria-expanded={locationDropdownOpen}
                aria-haspopup="menu"
                aria-label="Select your city"
              >
                <MapPin
                  size={15}
                  className="text-orange-500"
                />

                <span className="max-w-[110px] truncate">
                  {selectedCity}
                </span>

                <ChevronDown
                  size={14}
                  className={`text-gray-400 transition-transform duration-300 ${locationDropdownOpen ? 'rotate-180' : ''
                    }`}
                />
              </button>

              {/* LOCATION DROPDOWN */}
              {locationDropdownOpen && (
                <div
                  role="menu"
                  className={`absolute right-0 top-full mt-3 w-56 rounded-2xl p-2 shadow-2xl border z-[60] ${isHomePage
                    ? 'bg-gray-950 border-gray-800 text-white'
                    : 'bg-white border-gray-200 text-gray-900'
                    }`}
                >
                  <div className="px-3 py-2 text-[10px] font-bold uppercase tracking-widest text-orange-500 border-b border-gray-700/30">
                    Select Your City
                  </div>

                  <div className="py-1 space-y-1">
                    {POPULAR_CITIES.map((city) => {
                      const isCurrent =
                        city === 'All Cities'
                          ? selectedCity === 'Select Location'
                          : selectedCity === city

                      return (
                        <button
                          key={city}
                          type="button"
                          role="menuitem"
                          onClick={() => handleCitySelect(city)}
                          className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs text-left transition-colors ${isCurrent
                            ? 'bg-orange-500 text-white font-bold'
                            : isHomePage
                              ? 'text-gray-300 hover:bg-white/10'
                              : 'text-gray-700 hover:bg-gray-100'
                            }`}
                        >
                          <span className="flex items-center gap-2">
                            <Compass
                              size={14}
                              className={
                                isCurrent
                                  ? 'text-white'
                                  : 'text-orange-500'
                              }
                            />

                            {city}
                          </span>

                          {isCurrent && <Check size={14} />}
                        </button>
                      )
                    })}
                  </div>
                </div>
              )}
            </div>

              {/* LOGIN / PROFILE */}
{hasLinkedAccount ? (
  <Link
    to="/profile"
    className="hidden sm:inline-flex items-center gap-2 bg-orange-500 hover:bg-orange-600 text-white px-4 py-2.5 rounded-xl text-xs font-bold transition-all duration-300 hover:shadow-lg hover:shadow-orange-500/20"
  >
    <User size={15} />
    My Profile
  </Link>
) : (
  <Link
    to="/login"
    className={`hidden sm:inline-flex items-center gap-2 px-4 lg:px-5 py-2.5 rounded-xl text-xs font-bold transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg ${isHomePage
      ? 'bg-orange-500 hover:bg-orange-600 text-white shadow-orange-500/20'
      : 'bg-gray-950 hover:bg-orange-500 text-white'
    }`}
  >
    <User size={15} />
    Login
  </Link>
)}

            {/* MOBILE MENU BUTTON */}
            <button
              type="button"
              onClick={() => setMenuOpen((previous) => !previous)}
              className={`md:hidden p-2.5 rounded-xl border transition-all duration-200 ${isHomePage
                ? 'bg-white/5 border-white/10 text-white hover:bg-white/10'
                : 'bg-gray-100 border-gray-200 text-gray-900 hover:bg-gray-200'
                }`}
              aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={menuOpen}
              aria-controls="mobile-navigation"
            >
              {menuOpen ? (
                <X size={21} className="text-orange-500" />
              ) : (
                <Menu size={21} />
              )}
            </button>
          </div>
        </div>
      </header>

      {/* MOBILE NAVIGATION DRAWER */}
      {menuOpen && (
        <>
          {/* Backdrop */}
          <button
            type="button"
            aria-label="Close navigation menu"
            onClick={() => setMenuOpen(false)}
            className="fixed inset-0 z-[60] bg-black/60 backdrop-blur-sm md:hidden"
          />

          {/* Drawer */}
          <div
            id="mobile-navigation"
            className={`fixed inset-x-0 bottom-0 z-[70] md:hidden overflow-y-auto ${isHomePage
              ? 'bg-gray-950 text-white border-t border-white/10'
              : 'bg-white text-gray-900 border-t border-gray-200'
              }`}
            style={{ top: mobileDrawerTop }}
          >
            <div className="min-h-full flex flex-col justify-between p-5 sm:p-6">

              {/* NAVIGATION LINKS */}
              <div>
                <p className="text-[11px] font-bold uppercase tracking-widest text-orange-500 mb-4 px-3">
                  Explore Barbero
                </p>

                <nav
                  className="space-y-2"
                  aria-label="Mobile navigation"
                >
                  {navLinks.map((link) => {
                    const active = isLinkActive(link.path)

                    return (
                      <Link
                        key={link.path}
                        to={link.path}
                        onClick={() => setMenuOpen(false)}
                        aria-current={active ? 'page' : undefined}
                        className={`flex items-center justify-between px-4 py-3.5 rounded-2xl text-sm font-semibold transition-all duration-200 ${active
                          ? 'bg-orange-500 text-white shadow-lg shadow-orange-500/20'
                          : isHomePage
                            ? 'text-gray-300 hover:bg-white/10'
                            : 'text-gray-700 hover:bg-gray-100'
                          }`}
                      >
                        {link.name}

                        {active && (
                          <span className="w-2 h-2 rounded-full bg-white" />
                        )}
                      </Link>
                    )
                  })}
                </nav>

                {/* MOBILE CITY SELECTOR */}
                <div className="mt-6 pt-5 border-t border-gray-500/20">
                  <p className="text-[11px] font-bold uppercase tracking-widest text-orange-500 mb-3 px-2">
                    <MapPin size={13} className="inline mr-1" />
                    Choose Your Location
                  </p>

                  <div className="grid grid-cols-2 gap-2">
                    {POPULAR_CITIES.map((city) => {
                      const isCurrent =
                        city === 'All Cities'
                          ? selectedCity === 'Select Location'
                          : selectedCity === city

                      return (
                        <button
                          key={city}
                          type="button"
                          onClick={() => handleCitySelect(city)}
                          className={`px-3 py-3 rounded-xl text-xs font-semibold transition-all ${isCurrent
                            ? 'bg-orange-500 text-white'
                            : isHomePage
                              ? 'bg-white/5 text-gray-300 hover:bg-white/10'
                              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                            }`}
                        >
                          {city}
                        </button>
                      )
                    })}
                  </div>
                </div>
              </div>

              {/* MOBILE BOTTOM ACTIONS */}
              <div className="pt-6 mt-8 border-t border-gray-500/20 space-y-3">
                {hasLinkedAccount ? (
                  <Link
                    to="/profile"
                    onClick={() => setMenuOpen(false)}
                    className="w-full flex items-center justify-center gap-2 bg-orange-500 hover:bg-orange-600 text-white font-bold py-3.5 px-4 rounded-xl text-sm transition"
                  >
                    <User size={17} />
                    Go to My Dashboard
                  </Link>
                ) : (
                  <div className="flex gap-3">
                    <Link
                      to="/login"
                      onClick={() => setMenuOpen(false)}
                      className="flex-1 text-center bg-orange-500 hover:bg-orange-600 text-white font-bold py-3.5 px-4 rounded-xl text-sm transition"
                    >
                      Sign In
                    </Link>

                    <Link
                      to="/register"
                      onClick={() => setMenuOpen(false)}
                      className={`flex-1 text-center font-bold py-3.5 px-4 rounded-xl text-sm border transition ${isHomePage
                        ? 'border-white/20 text-white hover:bg-white/10'
                        : 'border-gray-300 text-gray-800 hover:bg-gray-100'
                        }`}
                    >
                      Register
                    </Link>
                  </div>
                )}

                <p className="text-center text-[11px] text-gray-500 pt-2">
                  Find Your Style. Book Your Barber.
                </p>
              </div>
            </div>
          </div>
        </>
      )}
    </>
  )
}

export default Navbar

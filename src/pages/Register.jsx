import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import API from '../api/axios'
import {
  User,
  Mail,
  Phone,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
} from 'lucide-react'

function Register() {
  const navigate = useNavigate()

  const [loading, setLoading] = useState(false)
  const [serverError, setServerError] = useState('')
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
    role: 'customer', // 'customer' or 'barber'
    agreeTerms: false,
  })

  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [errors, setErrors] = useState({})

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }))
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }))
    }
  }

  const validate = () => {
    const errs = {}

    if (!formData.name.trim()) {
      errs.name = 'Please enter your full name.'
    }

    if (!formData.email.trim()) {
      errs.email = 'Please enter your email address.'
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())) {
      errs.email = 'Please enter a valid email address.'
    }

    if (!formData.phone.trim()) {
      errs.phone = 'Please enter your phone number.'
    } else if (!/^\d{10}$/.test(formData.phone.trim())) {
      errs.phone = 'Please enter a valid 10-digit mobile number.'
    }

    if (!formData.password) {
      errs.password = 'Please create a password.'
    } else if (formData.password.length < 6) {
      errs.password = 'Password must be at least 6 characters long.'
    }

    if (formData.password !== formData.confirmPassword) {
      errs.confirmPassword = 'Passwords do not match.'
    }

    if (!formData.agreeTerms) {
      errs.agreeTerms = 'You must agree to the Terms of Service to create an account.'
    }

    setErrors(errs)
    return Object.keys(errs).length === 0
  }

  
  const handleSubmit = async (e) => {
    e.preventDefault()
    setServerError('')

    if (!validate()) return

    try {
      setLoading(true)

      const response = await API.post('/auth/register', {
      name: formData.name.trim(),
      email: formData.email.trim().toLowerCase(),
      phone: formData.phone.trim(),
      password: formData.password,
      role: formData.role,
      })

    const { token, user } = response.data

    // Clear any previous session
    localStorage.removeItem('barberoToken')
    localStorage.removeItem('barberoUser')
    sessionStorage.removeItem('barberoToken')
    sessionStorage.removeItem('barberoUser')

    // Save the newly registered account
    localStorage.setItem('barberoToken', token)
    localStorage.setItem('barberoUser', JSON.stringify(user))

    if (user.role === 'customer') {
    navigate('/dashboard', { replace: true })
    } else if (user.role === 'barber') {
    navigate('/salon-registration', { replace: true })
    }

  } catch (error) {
    setServerError(
      error.response?.data?.message ||
      'Registration failed. Please try again.'
    )
  } finally {
    setLoading(false)
  }
}

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col justify-center py-12 px-6">
      <div className="max-w-md w-full mx-auto">

        {/* Brand Header */}
        <div className="text-center mb-8">
          <Link to="/" className="inline-block">
            <h1 className="text-3xl font-extrabold tracking-wide text-gray-900">
              BARBER<span className="text-orange-500">O</span>
            </h1>
          </Link>
          <p className="text-gray-500 text-sm mt-2">
            Create an account to book salons faster and save your favorites.
          </p>
        </div>

        {/* Card Container */}
        <div className="bg-white p-8 md:p-10 rounded-3xl border border-gray-200 shadow-sm">
          {serverError && (
             <div className="mb-5 p-4 bg-red-50 border border-red-200 rounded-2xl text-xs text-red-700">
              {serverError}
             </div>
          )}
          <form onSubmit={handleSubmit} className="space-y-4">

            {/* Account Type Toggle */}
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-2 uppercase tracking-wide">
                I want to:
              </label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setFormData((prev) => ({ ...prev, role: 'customer' }))}
                  className={`py-2.5 px-3 rounded-xl text-xs font-bold transition cursor-pointer border ${
                    formData.role === 'customer'
                      ? 'bg-orange-500 text-white border-orange-500 shadow-xs'
                      : 'bg-gray-50 text-gray-700 border-gray-200 hover:bg-gray-100'
                  }`}
                >
                  Book Appointments
                </button>
                <button
                  type="button"
                  onClick={() => setFormData((prev) => ({ ...prev, role: 'barber' }))}
                  className={`py-2.5 px-3 rounded-xl text-xs font-bold transition cursor-pointer border ${
                    formData.role === 'barber'
                      ? 'bg-orange-500 text-white border-orange-500 shadow-xs'
                      : 'bg-gray-50 text-gray-700 border-gray-200 hover:bg-gray-100'
                  }`}
                >
                  List My Salon
                </button>
              </div>
            </div>

            {/* Full Name */}
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1 uppercase tracking-wide">
                Full Name
              </label>
              <div className="relative flex items-center">
                <User className="absolute left-3.5 text-gray-400" size={17} />
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="e.g. Rahul Sharma"
                  className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-orange-500 focus:bg-white transition"
                />
              </div>
              {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name}</p>}
            </div>

            {/* Email Address */}
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1 uppercase tracking-wide">
                Email Address
              </label>
              <div className="relative flex items-center">
                <Mail className="absolute left-3.5 text-gray-400" size={17} />
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="name@example.com"
                  className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-orange-500 focus:bg-white transition"
                />
              </div>
              {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email}</p>}
            </div>

            {/* Phone Number */}
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1 uppercase tracking-wide">
                Mobile Number (10 digits)
              </label>
              <div className="relative flex items-center">
                <Phone className="absolute left-3.5 text-gray-400" size={17} />
                <input
                  type="tel"
                  maxLength={10}
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  placeholder="9876543210"
                  className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-orange-500 focus:bg-white transition"
                />
              </div>
              {errors.phone && <p className="text-red-500 text-xs mt-1">{errors.phone}</p>}
            </div>

            {/* Password */}
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1 uppercase tracking-wide">
                Password
              </label>
              <div className="relative flex items-center">
                <Lock className="absolute left-3.5 text-gray-400" size={17} />
                <input
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="At least 6 characters"
                  className="w-full pl-10 pr-11 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-orange-500 focus:bg-white transition"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 text-gray-400 hover:text-gray-600 p-1"
                >
                  {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
              {errors.password && <p className="text-red-500 text-xs mt-1">{errors.password}</p>}
            </div>

            {/* Confirm Password */}
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1 uppercase tracking-wide">
                Confirm Password
              </label>
              <div className="relative flex items-center">
                <Lock className="absolute left-3.5 text-gray-400" size={17} />
                <input
                  type={showConfirmPassword ? 'text' : 'password'}
                  name="confirmPassword"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  placeholder="Re-enter your password"
                  className="w-full pl-10 pr-11 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-orange-500 focus:bg-white transition"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-3 text-gray-400 hover:text-gray-600 p-1"
                >
                  {showConfirmPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
              {errors.confirmPassword && (
                <p className="text-red-500 text-xs mt-1">{errors.confirmPassword}</p>
              )}
            </div>

            {/* Terms Checkbox */}
            <div className="pt-2">
              <label className="flex items-start gap-2.5 cursor-pointer text-xs text-gray-600">
                <input
                  type="checkbox"
                  name="agreeTerms"
                  checked={formData.agreeTerms}
                  onChange={handleChange}
                  className="w-4 h-4 mt-0.5 text-orange-500 rounded border-gray-300 focus:ring-orange-500"
                />
                <span>
                  I agree to the <span className="text-orange-500 underline">Terms of Service</span> and <span className="text-orange-500 underline">Privacy Policy</span>.
                </span>
              </label>
              {errors.agreeTerms && (
                <p className="text-red-500 text-xs mt-1">{errors.agreeTerms}</p>
              )}
            </div>

            {/* Submit */}
            <button
             type="submit"
             disabled={loading}
             className="w-full mt-4 bg-orange-500 hover:bg-orange-600 disabled:opacity-60 disabled:cursor-not-allowed text-white font-bold py-3.5 px-6 rounded-xl text-sm transition shadow-sm hover:shadow-orange-200 cursor-pointer flex items-center justify-center gap-2"
            >
             <span>{loading ? 'Creating Account...' : 'Create Account'}</span>
             {!loading && <ArrowRight size={16} />}
          </button>

          </form>

          {/* Switch to Login */}
          <div className="mt-8 pt-6 border-t border-gray-100 text-center">
            <p className="text-xs text-gray-500">
              Already have an account?{' '}
              <Link
                to="/login"
                className="font-bold text-orange-500 hover:text-orange-600 ml-1"
              >
                Sign In
              </Link>
            </p>
          </div>

        </div>

      </div>
    </div>
  )
}

export default Register


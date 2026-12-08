
import { useParams, useNavigate, useSearchParams } from 'react-router-dom'
import { useEffect, useState } from 'react'
import {
  Calendar,
  Clock,
  User,
  Phone,
  Mail,
  MapPin,
  CheckCircle2,
  AlertCircle,
  ArrowLeft,
  Scissors,
  Check
} from 'lucide-react'
import API from '../api/axios'

const TIME_SLOTS = [
  '10:00 AM',
  '11:00 AM',
  '12:00 PM',
  '02:00 PM',
  '03:00 PM',
  '04:00 PM',
  '05:00 PM',
  '06:00 PM',
]

function Booking() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const preselectedService = searchParams.get('service') || ''

  const [salon, setSalon] = useState(null)
  const [loading, setLoading] = useState(true)
  const [fetchError, setFetchError] = useState('')

  // Form Fields
  const [selectedServices, setSelectedServices] = useState([])
  const [selectedDate, setSelectedDate] = useState('')
  const [selectedTime, setSelectedTime] = useState('')
  const [customerName, setCustomerName] = useState('')
  const [phone, setPhone] = useState('')
  const [email, setEmail] = useState('')

  // UI & Submission State
  const [fieldErrors, setFieldErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)
  const [bookingError, setBookingError] = useState('')
  const [confirmedBooking, setConfirmedBooking] = useState(null)
  const [bookedSlots, setBookedSlots] = useState([])
  const [slotNotice, setSlotNotice] = useState('')
  const [scissorKey, setScissorKey] = useState(0)

  // Load customer credentials from localStorage
  useEffect(() => {
    const savedName = localStorage.getItem('barbero_customer_name')
    const savedPhone = localStorage.getItem('barbero_customer_phone')
    const savedEmail = localStorage.getItem('barbero_customer_email')

    if (savedName) setCustomerName(savedName)
    if (savedPhone) setPhone(savedPhone)
    if (savedEmail) setEmail(savedEmail)
  }, [])

  // Fetch salon details
  useEffect(() => {
    const fetchSalon = async () => {
      try {
        setLoading(true)
        setFetchError('')

        const response = await API.get(`/salons/${id}`)
        setSalon(response.data)

        // Pre-select service from URL query param
        if (preselectedService && response.data.services) {
          const match = response.data.services.find(
            (s) => s.name.toLowerCase() === preselectedService.toLowerCase()
          )

          if (match) {
            setSelectedServices([match.name])
          }
        }
      } catch (error) {
        console.error('Failed to fetch salon:', error)
        setFetchError('Salon details could not be loaded.')
      } finally {
        setLoading(false)
      }
    }

    fetchSalon()
  }, [id, preselectedService])

  // Fetch booked time slots
  useEffect(() => {
    const fetchBookedSlots = async () => {
      if (!salon?._id || !selectedDate) return

      try {
        const response = await API.get('/appointments/booked-slots', {
          params: {
            salon: salon._id,
            date: selectedDate,
          },
        })

        setBookedSlots(response.data.bookedSlots || [])
      } catch (error) {
        console.error('Failed to fetch booked slots:', error)
        setBookedSlots([])
      }
    }

    fetchBookedSlots()
  }, [salon?._id, selectedDate])

  // Calculate selected services, total price and duration
  const activeServices =
    salon?.services?.filter((item) =>
      selectedServices.includes(item.name)
    ) || []

  const totalPrice = activeServices.reduce(
    (total, item) => total + (Number(item.price) || 0),
    0
  )

  const totalDuration = activeServices.reduce(
    (total, item) => total + (Number(item.duration) || 0),
    0
  )

  // Form validation
  const validateForm = () => {
    const errors = {}

    if (selectedServices.length === 0) {
      errors.service = 'Please choose at least one service.'
    }

    if (!selectedDate) {
      errors.date = 'Please pick an appointment date.'
    }

    if (!selectedTime) {
      errors.time = 'Please select a preferred time slot.'
    }

    if (!customerName.trim()) {
      errors.customerName = 'Please enter your full name.'
    }

    if (!phone.trim()) {
      errors.phone = 'Please enter your phone number.'
    } else if (!/^\d{10}$/.test(phone.trim())) {
      errors.phone = 'Please enter a valid 10-digit mobile number.'
    }

    if (!email.trim()) {
      errors.email = 'Please enter your email address.'
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      errors.email = 'Please enter a valid email address.'
    }

    setFieldErrors(errors)
    return Object.keys(errors).length === 0
  }

  // Handle appointment submission
  const handleBooking = async (e) => {
    e.preventDefault()
    setBookingError('')

    if (!validateForm()) {
      return
    }

    try {
      setSubmitting(true)

      const response = await API.post('/appointments', {
        salon: salon._id,
        serviceNames: selectedServices,
        appointmentDate: selectedDate,
        appointmentTime: selectedTime,
        customerName: customerName.trim(),
        phone: phone.trim(),
        email: email.trim().toLowerCase(),
      })

      // Persist customer details
      localStorage.setItem('barbero_customer_name', customerName.trim())
      localStorage.setItem('barbero_customer_phone', phone.trim())
      localStorage.setItem('barbero_customer_email', email.trim().toLowerCase())

      setConfirmedBooking(response.data.appointment)
    } catch (error) {
      console.error('Booking failed:', error)

      const serverMessage =
        error.response?.data?.message ||
        'Unable to complete booking. Please try again.'

      setBookingError(serverMessage)

      // Handle slot conflict
      if (error.response?.status === 409) {
        setBookedSlots((prev) =>
          prev.includes(selectedTime) ? prev : [...prev, selectedTime]
        )

        setSelectedTime('')
        setSlotNotice(
          `${selectedTime} is already acquired! Please choose another time.`
        )
        setScissorKey((prev) => prev + 1)
      }
    } finally {
      setSubmitting(false)
    }
  }

  // Reset booking form
  const handleResetForm = () => {
    setConfirmedBooking(null)
    setSelectedServices([])
    setSelectedDate('')
    setSelectedTime('')
    setCustomerName('')
    setPhone('')
    setEmail('')
    setFieldErrors({})
    setBookingError('')
    setSlotNotice('')
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 py-12 px-6">
        <div className="max-w-4xl mx-auto animate-pulse space-y-6">
          <div className="h-6 bg-gray-200 rounded w-32" />
          <div className="h-28 bg-gray-200 rounded-3xl" />
          <div className="h-96 bg-gray-200 rounded-3xl" />
        </div>
      </div>
    )
  }

  if (fetchError || !salon) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center px-6">
        <div className="bg-white border border-gray-200 rounded-3xl p-10 max-w-md w-full text-center shadow-sm">
          <AlertCircle className="mx-auto text-red-500 mb-4" size={48} />
          <h2 className="text-2xl font-bold text-gray-900 mb-2">
            Salon Not Found
          </h2>
          <p className="text-gray-500 text-sm mb-6">
            {fetchError || 'Invalid salon ID.'}
          </p>
          <button
            onClick={() => navigate('/explore')}
            className="bg-orange-500 hover:bg-orange-600 text-white font-medium px-6 py-2.5 rounded-xl text-sm transition cursor-pointer"
          >
            Explore Salons
          </button>
        </div>
      </div>
    )
  }

  // Handle time slot selection
  const handleTimeSlotClick = (slot) => {
    const isBooked = bookedSlots.includes(slot)

    if (isBooked) {
      setSelectedTime('')
      setSlotNotice(`${slot} is already acquired! Please choose another time.`)
      setScissorKey((prev) => prev + 1)
      return
    }

    setSelectedTime(slot)
    setSlotNotice('')
    setBookingError('')

    if (fieldErrors.time) {
      setFieldErrors((prev) => ({ ...prev, time: '' }))
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-6">
      <div className="max-w-5xl mx-auto">

        {/* Back Link */}
        <button
          onClick={() => navigate(`/salon/${salon._id}`)}
          className="inline-flex items-center gap-2 mb-6 text-sm font-medium text-gray-600 hover:text-orange-500 transition cursor-pointer"
        >
          <ArrowLeft size={18} />
          Back to {salon.name}
        </button>

        {/* Booking Confirmation */}
        {confirmedBooking ? (
          <div className="bg-white rounded-3xl border border-gray-200 shadow-sm p-8 md:p-12 text-center max-w-2xl mx-auto">
            <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-5">
              <Check size={36} className="stroke-[3]" />
            </div>

            <span className="text-xs uppercase font-bold tracking-widest text-emerald-600 bg-emerald-50 px-3 py-1 rounded-full">
              Status: {confirmedBooking.status || 'Confirmed'}
            </span>

            <h1 className="text-3xl font-extrabold text-gray-900 mt-4">
              Appointment Confirmed!
            </h1>

            <p className="text-gray-500 text-sm mt-2">
              Thank you,{' '}
              <strong className="text-gray-800">
                {confirmedBooking.customerName}
              </strong>
              ! Your appointment has been successfully scheduled.
            </p>

            {/* Appointment Receipt */}
            <div className="bg-gray-50 border border-gray-200 rounded-2xl p-6 mt-8 text-left space-y-3 text-sm">

              <div className="flex justify-between border-b border-gray-200 pb-3">
                <span className="text-gray-500">Salon</span>
                <strong className="text-gray-900">{salon.name}</strong>
              </div>

              <div className="flex justify-between items-start border-b border-gray-200 pb-3 gap-4">
                <span className="text-gray-500 shrink-0">Services</span>
                <strong className="text-gray-900 text-right">
                  {confirmedBooking.services?.length
                    ? confirmedBooking.services.map((item) => item.name).join(', ')
                    : confirmedBooking.serviceName}
                </strong>
              </div>

              <div className="flex justify-between border-b border-gray-200 pb-3">
                <span className="text-gray-500">Total Duration</span>
                <strong className="text-gray-900">
                  {confirmedBooking.totalDuration || 0} mins
                </strong>
              </div>

              <div className="flex justify-between border-b border-gray-200 pb-3">
                <span className="text-gray-500">Date & Time</span>
                <strong className="text-gray-900 text-right">
                  {confirmedBooking.appointmentDate} at{' '}
                  {confirmedBooking.appointmentTime}
                </strong>
              </div>

              <div className="flex justify-between border-b border-gray-200 pb-3">
                <span className="text-gray-500">Total Price</span>
                <strong className="text-emerald-600 text-base">
                  ₹{confirmedBooking.price}
                </strong>
              </div>

              <div className="flex justify-between pt-1 text-xs text-gray-400">
                <span>Appointment Reference</span>
                <span className="font-mono">{confirmedBooking._id}</span>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-4 mt-8">
              <button
                onClick={() => navigate('/my-appointments')}
                className="flex-1 bg-orange-500 hover:bg-orange-600 text-white font-bold py-3.5 px-6 rounded-xl transition cursor-pointer text-sm"
              >
                View in My Appointments
              </button>

              <button
                onClick={handleResetForm}
                className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-800 font-semibold py-3.5 px-6 rounded-xl transition cursor-pointer text-sm"
              >
                Book Another Appointment
              </button>
            </div>
          </div>
        ) : (
          /* Main Booking Form */
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">

            {/* Left: Interactive Form */}
            <form
              onSubmit={handleBooking}
              className="lg:col-span-8 space-y-8"
            >

              {/* Salon Summary */}
              <div className="bg-white p-6 rounded-3xl border border-gray-200 shadow-sm flex items-center justify-between gap-4">
                <div>
                  <span className="text-xs uppercase font-semibold text-orange-500 tracking-wider">
                    Booking At
                  </span>
                  <h1 className="text-2xl font-bold text-gray-900 mt-1">
                    {salon.name}
                  </h1>
                  <p className="text-xs text-gray-500 flex items-center gap-1.5 mt-1">
                    <MapPin size={14} className="text-orange-500" />
                    {salon.address}, {salon.city}
                  </p>
                </div>

                {salon.phone && (
                  <span className="hidden sm:inline-flex text-xs bg-gray-100 text-gray-700 px-3 py-1.5 rounded-lg items-center gap-1">
                    <Phone size={13} className="text-orange-500" />
                    {salon.phone}
                  </span>
                )}
              </div>

              {/* Step 1: Select Services */}
              <div className="bg-white p-6 md:p-8 rounded-3xl border border-gray-200 shadow-sm">
                <div className="flex items-center gap-2 mb-4">
                  <Scissors className="text-orange-500" size={20} />
                  <h2 className="text-lg font-bold text-gray-900">
                    1. Select Services
                  </h2>
                </div>

                <p className="text-xs text-gray-500 mb-4">
                  You can select multiple services for one appointment.
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {salon.services?.map((item) => {
                    const isSelected = selectedServices.includes(item.name)

                    return (
                      <button
                        key={item._id || item.name}
                        type="button"
                        onClick={() => {
                          setSelectedServices((prev) =>
                            prev.includes(item.name)
                              ? prev.filter((name) => name !== item.name)
                              : [...prev, item.name]
                          )

                          if (fieldErrors.service) {
                            setFieldErrors((prev) => ({
                              ...prev,
                              service: '',
                            }))
                          }
                        }}
                        className={`p-4 rounded-2xl border text-left transition cursor-pointer flex justify-between items-center ${
                          isSelected
                            ? 'border-orange-500 bg-orange-50/50 ring-2 ring-orange-500'
                            : 'border-gray-200 hover:border-gray-300 bg-white'
                        }`}
                      >
                        <div>
                          <p className="font-bold text-gray-900 text-sm">
                            {item.name}
                          </p>
                          <p className="text-xs text-gray-500 mt-1 flex items-center gap-1">
                            <Clock size={12} className="text-orange-500" />
                            {item.duration || 30} mins
                          </p>
                        </div>

                        <div className="flex items-center gap-2">
                          <span className="font-extrabold text-gray-900 text-sm">
                            ₹{item.price}
                          </span>

                          {isSelected && (
                            <CheckCircle2
                              size={18}
                              className="text-orange-500 shrink-0"
                            />
                          )}
                        </div>
                      </button>
                    )
                  })}
                </div>

                {fieldErrors.service && (
                  <p className="text-red-500 text-xs mt-2">
                    {fieldErrors.service}
                  </p>
                )}
              </div>

              {/* Step 2: Select Date & Time */}
              <div className="bg-white p-6 md:p-8 rounded-3xl border border-gray-200 shadow-sm">
                <div className="flex items-center gap-2 mb-4">
                  <Calendar className="text-orange-500" size={20} />
                  <h2 className="text-lg font-bold text-gray-900">
                    2. Select Date & Time
                  </h2>
                </div>

                {/* Date Input */}
                <div className="mb-6">
                  <label className="block text-xs font-semibold text-gray-600 mb-2 uppercase tracking-wide">
                    Appointment Date
                  </label>

                  <input
                    type="date"
                    value={selectedDate}
                    onChange={(e) => {
                      setSelectedDate(e.target.value)
                      setSelectedTime('')
                      setSlotNotice('')

                      if (fieldErrors.date) {
                        setFieldErrors((prev) => ({
                          ...prev,
                          date: '',
                        }))
                      }
                    }}
                    min={new Date().toLocaleDateString('en-CA')}
                    className="w-full border border-gray-200 rounded-xl p-3 bg-gray-50 text-gray-800 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500 focus:bg-white transition"
                  />

                  {fieldErrors.date && (
                    <p className="text-red-500 text-xs mt-1.5">
                      {fieldErrors.date}
                    </p>
                  )}
                </div>

                {/* Time Slots */}
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-2 uppercase tracking-wide">
                    Available Time Slot
                  </label>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                    {TIME_SLOTS.map((slot) => {
                      const isBooked = bookedSlots.includes(slot)

                      return (
                        <button
                          key={slot}
                          type="button"
                          onClick={() => handleTimeSlotClick(slot)}
                          className={`rounded-xl border p-3 transition-all duration-200 ${
                            isBooked
                              ? 'border-red-300 bg-red-50 text-red-500 hover:bg-red-100'
                              : selectedTime === slot
                                ? 'border-orange-500 bg-orange-500 text-white'
                                : 'border-gray-200 bg-white text-gray-700 hover:border-orange-400'
                          }`}
                        >
                          {slot}
                          {isBooked && (
                            <span className="ml-1 text-xs">Booked</span>
                          )}
                        </button>
                      )
                    })}
                  </div>

                  {slotNotice && (
                    <div className="mt-4 flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-red-600">
                      <Scissors
                        key={scissorKey}
                        size={28}
                        className="shrink-0 scissor-snip"
                      />
                      <div>
                        <p className="font-semibold">
                          Slot Already Acquired!
                        </p>
                        <p className="text-sm">{slotNotice}</p>
                      </div>
                    </div>
                  )}

                  {fieldErrors.time && (
                    <p className="text-red-500 text-xs mt-2">
                      {fieldErrors.time}
                    </p>
                  )}
                </div>
              </div>

              {/* Step 3: Customer Details */}
              <div className="bg-white p-6 md:p-8 rounded-3xl border border-gray-200 shadow-sm">
                <div className="flex items-center gap-2 mb-4">
                  <User className="text-orange-500" size={20} />
                  <h2 className="text-lg font-bold text-gray-900">
                    3. Your Contact Details
                  </h2>
                </div>

                <div className="space-y-4">

                  {/* Customer Name */}
                  <div>
                    <label className="block text-xs font-semibold text-gray-600 mb-1.5">
                      Full Name
                    </label>

                    <div className="relative flex items-center">
                      <User className="absolute left-3.5 text-gray-400" size={17} />
                      <input
                        type="text"
                        placeholder="e.g. Kabir singh"
                        value={customerName}
                        onChange={(e) => {
                          setCustomerName(e.target.value)

                          if (fieldErrors.customerName) {
                            setFieldErrors((prev) => ({
                              ...prev,
                              customerName: '',
                            }))
                          }
                        }}
                        className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-orange-500 focus:bg-white transition"
                      />
                    </div>

                    {fieldErrors.customerName && (
                      <p className="text-red-500 text-xs mt-1">
                        {fieldErrors.customerName}
                      </p>
                    )}
                  </div>

                  {/* Phone & Email */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

                    {/* Phone */}
                    <div>
                      <label className="block text-xs font-semibold text-gray-600 mb-1.5">
                        Phone Number (10 digits)
                      </label>

                      <div className="relative flex items-center">
                        <Phone className="absolute left-3.5 text-gray-400" size={17} />
                        <input
                          type="tel"
                          maxLength={10}
                          placeholder="e.g. 9876543210"
                          value={phone}
                          onChange={(e) => {
                            setPhone(e.target.value)

                            if (fieldErrors.phone) {
                              setFieldErrors((prev) => ({
                                ...prev,
                                phone: '',
                              }))
                            }
                          }}
                          className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-orange-500 focus:bg-white transition"
                        />
                      </div>

                      {fieldErrors.phone && (
                        <p className="text-red-500 text-xs mt-1">
                          {fieldErrors.phone}
                        </p>
                      )}
                    </div>

                    {/* Email */}
                    <div>
                      <label className="block text-xs font-semibold text-gray-600 mb-1.5">
                        Email Address
                      </label>

                      <div className="relative flex items-center">
                        <Mail className="absolute left-3.5 text-gray-400" size={17} />
                        <input
                          type="email"
                          placeholder="e.g. kabir@example.com"
                          value={email}
                          onChange={(e) => {
                            setEmail(e.target.value)

                            if (fieldErrors.email) {
                              setFieldErrors((prev) => ({
                                ...prev,
                                email: '',
                              }))
                            }
                          }}
                          className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-orange-500 focus:bg-white transition"
                        />
                      </div>

                      {fieldErrors.email && (
                        <p className="text-red-500 text-xs mt-1">
                          {fieldErrors.email}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Server Error */}
              {bookingError && (
                <div className="p-4 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-sm flex items-start gap-3">
                  <AlertCircle size={20} className="shrink-0 text-red-500 mt-0.5" />
                  <div>
                    <strong className="block font-semibold">
                      Booking Error
                    </strong>
                    <span>{bookingError}</span>
                  </div>
                </div>
              )}

              {/* Submit */}
              <button
                type="submit"
                disabled={submitting}
                className="w-full bg-orange-500 hover:bg-orange-600 text-white font-bold py-4 px-6 rounded-2xl text-base transition shadow-md hover:shadow-orange-200 disabled:opacity-50 cursor-pointer flex items-center justify-center gap-2"
              >
                {submitting ? (
                  <span>Checking slot & confirming...</span>
                ) : (
                  <>
                    <CheckCircle2 size={18} />
                    Confirm Appointment
                  </>
                )}
              </button>
            </form>

            {/* Right: Booking Summary */}
            <div className="lg:col-span-4">
              <div className="bg-white p-6 rounded-3xl border border-gray-200 shadow-sm sticky top-6">
                <h3 className="text-base font-bold text-gray-900 pb-4 border-b border-gray-100">
                  Booking Summary
                </h3>

                <div className="py-4 space-y-3.5 text-sm border-b border-gray-100">

                  <div className="flex justify-between items-start">
                    <span className="text-gray-500 text-xs">Salon</span>
                    <strong className="text-gray-900 text-right text-xs max-w-[60%]">
                      {salon.name}
                    </strong>
                  </div>

                  <div className="flex justify-between items-start gap-4">
                    <span className="text-gray-500 text-xs">Services</span>
                    <strong className="text-gray-900 text-right text-xs max-w-[65%]">
                      {activeServices.length > 0
                        ? activeServices.map((item) => item.name).join(', ')
                        : 'None selected'}
                    </strong>
                  </div>

                  <div className="flex justify-between items-start">
                    <span className="text-gray-500 text-xs">
                      Total Duration
                    </span>
                    <span className="text-gray-700 text-xs">
                      {activeServices.length > 0
                        ? `${totalDuration} mins`
                        : '—'}
                    </span>
                  </div>

                  <div className="flex justify-between items-start">
                    <span className="text-gray-500 text-xs">Date</span>
                    <span className="text-gray-700 text-xs">
                      {selectedDate || 'Select date'}
                    </span>
                  </div>

                  <div className="flex justify-between items-start">
                    <span className="text-gray-500 text-xs">Time</span>
                    <span className="text-gray-700 text-xs">
                      {selectedTime || 'Select time slot'}
                    </span>
                  </div>
                </div>

                {/* Total Price */}
                <div className="pt-4 flex items-baseline justify-between">
                  <span className="text-sm font-semibold text-gray-600">
                    Total Payable:
                  </span>
                  <span className="text-2xl font-extrabold text-gray-900">
                    ₹{totalPrice}
                  </span>
                </div>

                <div className="mt-6 p-3 bg-orange-50 border border-orange-100 rounded-xl text-xs text-orange-800">
                  <p className="font-semibold mb-1">Pay at the Salon</p>
                  <p className="text-orange-700">
                    No advance payment required. Pay directly upon completing your grooming service.
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      <style>{`
        @keyframes scissorSnip {
          0% { transform: rotate(-25deg) scale(0.8); }
          40% { transform: rotate(25deg) scale(1.2); }
          70% { transform: rotate(-15deg) scale(1.1); }
          100% { transform: rotate(0deg) scale(1); }
        }

        .scissor-snip {
          animation: scissorSnip 0.6s ease-in-out;
        }
      `}</style>
    </div>
  )
}

export default Booking

import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import API from '../api/axios'
import {
  CalendarDays,
  Clock,
  MapPin,
  Scissors,
  CheckCircle2,
  XCircle,
  AlertCircle,
  AlertTriangle,
  X
} from 'lucide-react'

function MyAppointments() {
  const [appointments, setAppointments] = useState([])
  const [loading, setLoading] = useState(false)
  const [searched, setSearched] = useState(false)
  const [error, setError] = useState('')
  const [activeTab, setActiveTab] = useState('ALL') // 'ALL', 'ACTIVE', 'CANCELLED'

  // Cancellation Modal State
  const [appointmentToCancel, setAppointmentToCancel] = useState(null)
  const [cancelling, setCancelling] = useState(false)
  const [cancelSuccessMsg, setCancelSuccessMsg] = useState('')

  // Automatically fetch appointments for the logged-in customer
  useEffect(() => {
  const fetchAppointments = async () => {
    try {
      setLoading(true)
      setError('')

      const response = await API.get('/appointments/my-appointments')

      setAppointments(response.data.appointments || [])
      setSearched(true)
    } catch (err) {
      console.error('Failed to fetch appointments:', err)

      setError(
        err.response?.data?.message ||
        'Failed to load your appointments. Please try again.'
      )
      setSearched(true)
    } finally {
      setLoading(false)
    }
  }

  fetchAppointments()
  }, [])

  // Execute cancellation after confirmation in modal
  const confirmCancellation = async () => {
    if (!appointmentToCancel) return

    try {
      setCancelling(true)
      setError('')

      const response = await API.patch(
        `/appointments/${appointmentToCancel._id}/cancel`
      )

      // Update state locally so the UI updates immediately
      setAppointments((previous) =>
        previous.map((appointment) =>
          appointment._id === appointmentToCancel._id
            ? { ...appointment, status: 'Cancelled', slotActive: false }
            : appointment
        )
      )

      setCancelSuccessMsg(
        response.data.message || 'Appointment cancelled successfully.'
      )
      setAppointmentToCancel(null)
    } catch (err) {
      console.error('Cancellation failed:', err)
      setError(
        err.response?.data?.message ||
          'Failed to cancel this appointment. It may already be cancelled or non-refundable.'
      )
    } finally {
      setCancelling(false)
    }
  }

  
// Sort appointments by status and appointment date
const sortedAppointments = [...appointments].sort((a, b) => {
  const cancelledA = ['Cancelled', 'Rejected'].includes(a.status)
  const cancelledB = ['Cancelled', 'Rejected'].includes(b.status)

  // Cancelled and rejected appointments always go to the bottom
  if (cancelledA !== cancelledB) {
    return cancelledA ? 1 : -1
  }

  const dateA = new Date(`${a.appointmentDate} ${a.appointmentTime}`)
  const dateB = new Date(`${b.appointmentDate} ${b.appointmentTime}`)
  const now = new Date()

  const pastA = dateA < now
  const pastB = dateB < now

  // Upcoming appointments before past appointments
  if (!cancelledA && pastA !== pastB) {
    return pastA ? 1 : -1
  }

  // Pending appointments before confirmed appointments
  if (!cancelledA && a.status !== b.status) {
    if (a.status === 'Pending') return -1
    if (b.status === 'Pending') return 1
  }

  // Upcoming: nearest appointment first
  // Past/cancelled: most recent appointment first
  return pastA || cancelledA
    ? dateB - dateA
    : dateA - dateB
})

// Filter sorted appointments for tabs
const filteredAppointments = sortedAppointments.filter((app) => {
  if (activeTab === 'ACTIVE') {
    return app.status === 'Confirmed' || app.status === 'Pending'
  }

  if (activeTab === 'CANCELLED') {
    return app.status === 'Cancelled' || app.status === 'Rejected'
  }

  return true
})


  const activeCount = appointments.filter(
    (a) => a.status === 'Confirmed' || a.status === 'Pending'
  ).length
  const cancelledCount = appointments.filter(
    (a) => a.status === 'Cancelled' || a.status === 'Rejected'
  ).length

  return (
    <div className="min-h-screen bg-gray-50 py-10 px-6">
      <div className="max-w-4xl mx-auto">

        {/* Page Title */}
        <div className="mb-8">
          <p className="text-orange-500 font-semibold text-sm uppercase tracking-wider mb-2">
            Manage Bookings
          </p>
          <h1 className="text-3xl md:text-4xl font-extrabold text-gray-900">
            My Appointments
          </h1>
          <p className="text-gray-500 mt-2 text-base">
            Track upcoming bookings, review past visits, or cancel appointments when plans change.
          </p>
        </div>

        {/* Global Notifications */}
        {cancelSuccessMsg && (
          <div className="mb-6 p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <CheckCircle2 size={18} className="text-emerald-600 shrink-0" />
              <span>{cancelSuccessMsg}</span>
            </div>
            <button
              onClick={() => setCancelSuccessMsg('')}
              className="text-emerald-700 hover:text-emerald-900"
            >
              <X size={16} />
            </button>
          </div>
        )}

        {error && (
          <div className="mb-6 p-4 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-sm flex items-center gap-2.5">
            <AlertCircle size={18} className="text-red-500 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {loading && (
         <div className="text-center py-12">
          <div className="animate-spin rounded-full h-10 w-10 border-4 border-orange-500 border-t-transparent mx-auto mb-4"></div>
          <p className="text-gray-500 font-medium">
           Loading your appointments...
          </p>
         </div>
      )}

        {/* Filter Tabs when appointments exist */}
        {searched && !loading && appointments.length > 0 && (
          <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
            <div className="flex items-center gap-2">
              <button
                onClick={() => setActiveTab('ALL')}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
                  activeTab === 'ALL'
                    ? 'bg-gray-900 text-white'
                    : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-100'
                }`}
              >
                All ({appointments.length})
              </button>

              <button
                onClick={() => setActiveTab('ACTIVE')}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
                  activeTab === 'ACTIVE'
                    ? 'bg-orange-500 text-white'
                    : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-100'
                }`}
              >
                Upcoming ({activeCount})
              </button>

              <button
                onClick={() => setActiveTab('CANCELLED')}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
                  activeTab === 'CANCELLED'
                    ? 'bg-red-500 text-white'
                    : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-100'
                }`}
              >
                Cancelled ({cancelledCount})
              </button>
            </div>

            <span className="text-xs text-gray-400">
              Showing {filteredAppointments.length} of {appointments.length}
            </span>
          </div>
        )}

        
        {/* Empty State after search */}
        {searched && !loading && !error && appointments.length === 0 && (
          <div className="bg-white rounded-3xl border border-gray-200 p-12 text-center shadow-sm">
            <div className="w-16 h-16 bg-gray-100 text-gray-400 rounded-full flex items-center justify-center mx-auto mb-4">
              <CalendarDays size={30} />
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">
              No Appointments Found
            </h3>
            <p className="text-gray-500 text-sm max-w-md mx-auto mb-6">
              You don't have any appointments yet. Explore salons and book your first appointment!
            </p>
            <Link
              to="/explore"
              className="inline-block bg-orange-500 hover:bg-orange-600 text-white font-semibold px-6 py-2.5 rounded-xl text-sm transition"
            >
              Explore Salons & Book Now
            </Link>
          </div>
        )}

        {/* Appointments List */}
        {searched && !loading && filteredAppointments.length > 0 && (
          <div className="space-y-5">
            {filteredAppointments.map((appointment) => {
              const isCancelled =
                appointment.status === 'Cancelled' ||
                appointment.status === 'Rejected'
              const isConfirmed = appointment.status === 'Confirmed'

              return (
                <div
                  key={appointment._id}
                  className="bg-white p-6 md:p-7 rounded-3xl shadow-sm border border-gray-200 transition hover:shadow-md"
                >
                  {/* Card Header */}
                  <div className="flex flex-wrap justify-between items-start gap-4">
                    <div>
                      <span className="text-xs font-mono text-gray-400">
                        REF: #{appointment._id.slice(-6).toUpperCase()}
                      </span>
                      <h3 className="text-xl font-extrabold text-gray-900 mt-0.5">
                        {appointment.salon?.name || 'Salon'}
                      </h3>
                      <p className="text-gray-500 text-xs mt-1.5 flex items-center gap-1.5">
                        <MapPin size={14} className="text-orange-500 shrink-0" />
                        <span>
                          {appointment.salon?.address}, {appointment.salon?.city}
                        </span>
                      </p>
                    </div>

                    {/* Status Badge */}
                    <span
                      className={`inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-full ${
                        isCancelled
                          ? 'bg-red-50 text-red-600 border border-red-200'
                          : isConfirmed
                          ? 'bg-emerald-50 text-emerald-600 border border-emerald-200'
                          : 'bg-amber-50 text-amber-700 border border-amber-200'
                      }`}
                    >
                      {isCancelled ? (
                        <XCircle size={14} />
                      ) : isConfirmed ? (
                        <CheckCircle2 size={14} />
                      ) : (
                        <Clock size={14} />
                      )}
                      {appointment.status}
                    </span>
                  </div>

                  {/* Details Grid */}
                  <div className="border-t border-gray-100 mt-5 pt-5 grid grid-cols-2 sm:grid-cols-4 gap-4 text-sm">
                    <div>
                      <span className="text-xs text-gray-400 block">Date</span>
                      <p className="font-semibold text-gray-800 flex items-center gap-1.5 mt-1">
                        <CalendarDays size={15} className="text-orange-500" />
                        {appointment.appointmentDate}
                      </p>
                    </div>

                    <div>
                      <span className="text-xs text-gray-400 block">Time Slot</span>
                      <p className="font-semibold text-gray-800 flex items-center gap-1.5 mt-1">
                        <Clock size={15} className="text-orange-500" />
                        {appointment.appointmentTime}
                      </p>
                    </div>

                    <div>
                      <span className="text-xs text-gray-400 block">Service</span>
                      <p className="font-semibold text-gray-800 flex items-center gap-1.5 mt-1">
                        <Scissors size={15} className="text-orange-500" />
                        {appointment.serviceName}
                      </p>
                    </div>

                    <div>
                      <span className="text-xs text-gray-400 block">Price</span>
                      <p className="font-extrabold text-gray-900 mt-1">
                        ₹{appointment.price}
                      </p>
                    </div>
                  </div>

                  {/* Card Actions / Cancellation Info */}
                  <div className="border-t border-gray-100 mt-5 pt-4 flex flex-wrap items-center justify-between gap-3">
                    <span className="text-xs text-gray-400">
                      Booked for: <strong className="text-gray-700">{appointment.customerName}</strong>
                    </span>

                    {!isCancelled ? (
                      <button
                        onClick={() => setAppointmentToCancel(appointment)}
                        className="text-xs font-bold text-red-600 hover:text-red-700 hover:bg-red-50 border border-red-200 px-4 py-2 rounded-xl transition cursor-pointer flex items-center gap-1.5"
                      >
                        <XCircle size={14} />
                        Cancel Appointment
                      </button>
                    ) : (
                      <span className="text-xs text-gray-400 italic">
                        This appointment is cancelled.
                      </span>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        )}

        {/* Cancellation Confirmation Modal */}
        {appointmentToCancel && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
            <div className="bg-white rounded-3xl p-6 md:p-8 max-w-md w-full shadow-2xl border border-gray-200">
              <div className="w-14 h-14 bg-red-50 text-red-600 rounded-full flex items-center justify-center mx-auto mb-4">
                <AlertTriangle size={28} />
              </div>

              <h3 className="text-xl font-bold text-gray-900 text-center mb-2">
                Cancel Appointment?
              </h3>

              <p className="text-gray-500 text-sm text-center mb-6 leading-relaxed">
                Are you sure you want to cancel your{' '}
                <strong className="text-gray-800">
                  {appointmentToCancel.serviceName}
                </strong>{' '}
                appointment at{' '}
                <strong className="text-gray-800">
                  {appointmentToCancel.salon?.name || 'the salon'}
                </strong>{' '}
                on{' '}
                <strong className="text-gray-800">
                  {appointmentToCancel.appointmentDate}
                </strong>{' '}
                at{' '}
                <strong className="text-gray-800">
                  {appointmentToCancel.appointmentTime}
                </strong>
                ? This will immediately release your time slot.
              </p>

              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => setAppointmentToCancel(null)}
                  disabled={cancelling}
                  className="flex-1 py-3 px-4 rounded-xl border border-gray-300 text-gray-700 font-semibold text-sm hover:bg-gray-100 transition cursor-pointer"
                >
                  Keep Booking
                </button>

                <button
                  type="button"
                  onClick={confirmCancellation}
                  disabled={cancelling}
                  className="flex-1 py-3 px-4 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-sm transition shadow-sm disabled:opacity-50 cursor-pointer flex items-center justify-center gap-1.5"
                >
                  {cancelling ? (
                    <span>Cancelling...</span>
                  ) : (
                    <>
                      <XCircle size={16} />
                      Yes, Cancel
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  )
}

export default MyAppointments

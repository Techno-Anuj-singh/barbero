
import { useState, useEffect } from 'react'
import {
  Scissors,
  Loader2,
  CalendarDays,
  Clock,
  Phone,
  Mail,
  UserRound,
  Check,
  X,
  RefreshCw,
  MapPin,
} from 'lucide-react'
import API from '../api/axios'

function SalonDashboard() {
  const [salon, setSalon] = useState(null)
  const [appointments, setAppointments] = useState([])
  const [loading, setLoading] = useState(true)
  const [appointmentsLoading, setAppointmentsLoading] = useState(true)
  const [error, setError] = useState('')
  const [appointmentError, setAppointmentError] = useState('')
  const [updatingId, setUpdatingId] = useState(null)

  
const fetchAppointments = async () => {
  try {
    setAppointmentsLoading(true)
    setAppointmentError('')

    const response = await API.get('/appointments/salon-appointments')

    console.log('Salon appointments response:', response.data)
    console.log('Appointments received:', response.data.appointments)

    setAppointments(response.data.appointments || [])
  } catch (err) {
    console.error(
      'Appointments API error:',
      err.response?.data || err
    )

    setAppointmentError(
      err.response?.data?.message ||
      'Failed to load appointments.'
    )
  } finally {
    setAppointmentsLoading(false)
  }
}


  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const response = await API.get('/salons/my-salon')
        setSalon(response.data.salon)
      } catch (err) {
        setError(
          err.response?.data?.message ||
          'Failed to load your salon.'
        )
      } finally {
        setLoading(false)
      }
    }

    fetchDashboard()
    fetchAppointments()
  }, [])

  const handleAppointmentStatus = async (appointmentId, status) => {
    try {
      setUpdatingId(appointmentId)

      await API.patch(`/appointments/${appointmentId}/status`, {
        status,
      })

      await fetchAppointments()
    } catch (err) {
      alert(
        err.response?.data?.message ||
        'Failed to update appointment.'
      )
    } finally {
      setUpdatingId(null)
    }
  }

  const pendingCount = appointments.filter(
    (item) => item.status === 'Pending'
  ).length

  const confirmedCount = appointments.filter(
    (item) => item.status === 'Confirmed'
  ).length

  const rejectedCount = appointments.filter(
    (item) => item.status === 'Rejected'
  ).length

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="animate-spin" size={32} />
        <span className="ml-3">Loading your salon...</span>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
        <div className="bg-white rounded-2xl shadow-sm p-8 max-w-md w-full text-center">
          <Scissors size={40} className="mx-auto mb-4 text-gray-700" />
          <h2 className="text-xl font-bold text-gray-900">
            No Salon Found
          </h2>
          <p className="mt-3 text-gray-600">{error}</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 px-4 py-10">
      <div className="mx-auto max-w-7xl">

        {/* Dashboard Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              Welcome, {salon.name}
            </h1>
            <p className="mt-2 text-gray-600">
              Manage your salon, appointments, services and business.
            </p>
          </div>

          <button
            onClick={fetchAppointments}
            disabled={appointmentsLoading}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-gray-900 text-white hover:bg-orange-500 transition disabled:opacity-50"
          >
            <RefreshCw
              size={16}
              className={appointmentsLoading ? 'animate-spin' : ''}
            />
            Refresh
          </button>
        </div>

        {/* Salon Information */}
        <div className="mt-8 bg-white rounded-2xl shadow-sm p-6">
          <div className="flex items-center gap-3">
            <Scissors className="text-orange-500" size={24} />
            <h2 className="text-xl font-semibold">
              Salon Information
            </h2>
          </div>

          <div className="mt-5 grid sm:grid-cols-2 gap-4">
            <p className="text-gray-700">
              <strong>Name:</strong> {salon.name}
            </p>

            <p className="text-gray-700">
              <strong>City:</strong> {salon.city}
            </p>

            <p className="text-gray-700 sm:col-span-2">
              <MapPin size={16} className="inline mr-1 text-orange-500" />
              {salon.address}
            </p>

            <p className="text-gray-700">
              <strong>Status:</strong>{' '}
              <span className={salon.isOpen ? 'text-green-600' : 'text-gray-500'}>
                {salon.isOpen ? 'Online' : 'Offline'}
              </span>
            </p>
          </div>
        </div>

        {/* Appointment Statistics */}
        <div className="mt-8 grid grid-cols-1 sm:grid-cols-3 gap-5">
          <div className="bg-white p-6 rounded-2xl shadow-sm">
            <p className="text-sm text-gray-500">Pending Appointments</p>
            <h3 className="text-3xl font-bold text-orange-500 mt-2">
              {pendingCount}
            </h3>
          </div>

          <div className="bg-white p-6 rounded-2xl shadow-sm">
            <p className="text-sm text-gray-500">Confirmed Appointments</p>
            <h3 className="text-3xl font-bold text-green-600 mt-2">
              {confirmedCount}
            </h3>
          </div>

          <div className="bg-white p-6 rounded-2xl shadow-sm">
            <p className="text-sm text-gray-500">Rejected Appointments</p>
            <h3 className="text-3xl font-bold text-red-500 mt-2">
              {rejectedCount}
            </h3>
          </div>
        </div>

        {/* Appointment Management */}
        <div className="mt-8">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className="text-2xl font-bold text-gray-900">
                Manage Appointments
              </h2>
              <p className="text-gray-500 mt-1">
                View and manage your customer bookings.
              </p>
            </div>
          </div>

          {appointmentsLoading ? (
            <div className="bg-white rounded-2xl p-10 flex justify-center items-center">
              <Loader2 className="animate-spin text-orange-500" size={28} />
              <span className="ml-3 text-gray-600">
                Loading appointments...
              </span>
            </div>
          ) : appointmentError ? (
            <div className="bg-white rounded-2xl p-6 text-center">
              <p className="text-red-500">{appointmentError}</p>
              <button
                onClick={fetchAppointments}
                className="mt-4 text-orange-600 font-semibold"
              >
                Try Again
              </button>
            </div>
          ) : appointments.length === 0 ? (
            <div className="bg-white rounded-2xl shadow-sm p-10 text-center">
              <CalendarDays
                size={42}
                className="mx-auto text-gray-300 mb-4"
              />
              <h3 className="text-lg font-semibold text-gray-800">
                No Appointments Yet
              </h3>
              <p className="text-gray-500 mt-2">
                Customer bookings will appear here.
              </p>
            </div>
          ) : (
            <div className="grid gap-5">
              {appointments.map((appointment) => (
                <div
                  key={appointment._id}
                  className="bg-white rounded-2xl shadow-sm p-6 border border-gray-100"
                >
                  <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-5">

                    {/* Customer Details */}
                    <div className="flex-1">
                      <div className="flex flex-wrap items-center gap-3">
                        <h3 className="text-lg font-bold text-gray-900">
                          {appointment.customerName}
                        </h3>

                        <span
                          className={`text-xs font-bold px-3 py-1 rounded-full ${
                            appointment.status === 'Confirmed'
                              ? 'bg-green-100 text-green-700'
                              : appointment.status === 'Rejected'
                                ? 'bg-red-100 text-red-700'
                                : appointment.status === 'Cancelled'
                                  ? 'bg-gray-100 text-gray-600'
                                  : 'bg-orange-100 text-orange-700'
                          }`}
                        >
                          {appointment.status}
                        </span>
                      </div>

                      <div className="mt-4 grid sm:grid-cols-2 gap-3 text-sm text-gray-600">
                        <p>
                          <Scissors size={15} className="inline mr-2 text-orange-500" />
                          {appointment.serviceName}
                        </p>

                        <p className="font-semibold text-gray-900">
                          ₹{appointment.price}
                        </p>

                        <p>
                          <CalendarDays size={15} className="inline mr-2 text-orange-500" />
                          {appointment.appointmentDate}
                        </p>

                        <p>
                          <Clock size={15} className="inline mr-2 text-orange-500" />
                          {appointment.appointmentTime}
                        </p>

                        <p>
                          <Phone size={15} className="inline mr-2 text-orange-500" />
                          {appointment.phone}
                        </p>

                        <p className="break-all">
                          <Mail size={15} className="inline mr-2 text-orange-500" />
                          {appointment.email}
                        </p>
                      </div>
                    </div>

                    {/* Booking Actions */}
                    {appointment.status === 'Pending' && (
                      <div className="flex gap-3 md:flex-col">
                        <button
                          onClick={() =>
                            handleAppointmentStatus(
                              appointment._id,
                              'Confirmed'
                            )
                          }
                          disabled={updatingId === appointment._id}
                          className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-green-600 text-white hover:bg-green-700 transition disabled:opacity-50"
                        >
                          {updatingId === appointment._id ? (
                            <Loader2 size={16} className="animate-spin" />
                          ) : (
                            <Check size={16} />
                          )}
                          Confirm
                        </button>

                        <button
                          onClick={() =>
                            handleAppointmentStatus(
                              appointment._id,
                              'Rejected'
                            )
                          }
                          disabled={updatingId === appointment._id}
                          className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-red-50 text-red-600 hover:bg-red-100 transition disabled:opacity-50"
                        >
                          <X size={16} />
                          Reject
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default SalonDashboard

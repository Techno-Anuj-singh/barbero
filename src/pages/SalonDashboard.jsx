
import { useState, useEffect } from 'react'
import {
  Scissors,
  Loader2,
  CalendarDays,
  Clock,
  Phone,
  Mail,
  Check,
  X,
  RefreshCw,
  MapPin,
  Pencil,
  Plus,
  Trash2,
  ImagePlus,
  Save,
} from 'lucide-react'
import API from '../api/axios'

function SalonDashboard() {
  const [salons, setSalons] = useState([])
  const [selectedSalon, setSelectedSalon] = useState(null)
  const [appointments, setAppointments] = useState([])
  const [loading, setLoading] = useState(true)
  const [appointmentsLoading, setAppointmentsLoading] = useState(true)
  const [error, setError] = useState('')
  const [appointmentError, setAppointmentError] = useState('')
  const [updatingId, setUpdatingId] = useState(null)

  // Salon editor state
  const [editing, setEditing] = useState(false)
  const [savingSalon, setSavingSalon] = useState(false)
  const [salonError, setSalonError] = useState('')
  const [salonSuccess, setSalonSuccess] = useState('')
  const [form, setForm] = useState({
    name: '',
    description: '',
    address: '',
    city: '',
    phone: '',
    isOpen: false,
  })
  const [existingImages, setExistingImages] = useState([])
  const [newImages, setNewImages] = useState([])
  const [services, setServices] = useState([])

  const fetchAppointments = async () => {
    try {
      setAppointmentsLoading(true)
      setAppointmentError('')

      const response = await API.get('/appointments/salon-appointments')
      setAppointments(response.data.appointments || [])
    } catch (err) {
      setAppointmentError(
        err.response?.data?.message || 'Failed to load appointments.'
      )
    } finally {
      setAppointmentsLoading(false)
    }
  }

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const response = await API.get('/salons/my-salon')
        const salonList = response.data.salons || []

        setSalons(salonList)
        setSelectedSalon(salonList[0] || null)
      } catch (err) {
        setError(
          err.response?.data?.message || 'Failed to load your salon.'
        )
      } finally {
        setLoading(false)
      }
    }

    fetchDashboard()
    fetchAppointments()
  }, [])

  const openEditor = () => {
    if (!selectedSalon) return

    setForm({
      name: selectedSalon.name || '',
      description: selectedSalon.description || '',
      address: selectedSalon.address || '',
      city: selectedSalon.city || '',
      phone: selectedSalon.phone || '',
      isOpen: Boolean(selectedSalon.isOpen),
    })

    setExistingImages(selectedSalon.images || [])
    setNewImages([])
    setServices(
      (selectedSalon.services || []).map((service) => ({
        name: service.name || '',
        price: service.price ?? '',
        duration: service.duration ?? '',
      }))
    )

    setSalonError('')
    setSalonSuccess('')
    setEditing(true)
  }

  const closeEditor = () => {
    if (savingSalon) return
    setEditing(false)
    setNewImages([])
  }

  const handleFormChange = (e) => {
    const { name, value, type, checked } = e.target

    setForm((previous) => ({
      ...previous,
      [name]: type === 'checkbox' ? checked : value,
    }))
  }

  const addImages = (e) => {
    const selectedFiles = Array.from(e.target.files || [])
    const remainingSlots = 5 - existingImages.length - newImages.length

    if (selectedFiles.length > remainingSlots) {
      setSalonError(`You can add only ${remainingSlots} more photo(s). Maximum is 5.`)
    } else {
      setSalonError('')
      setNewImages((previous) => [...previous, ...selectedFiles])
    }

    e.target.value = ''
  }

  const removeExistingImage = (imageUrl) => {
    setExistingImages((previous) =>
      previous.filter((image) => image !== imageUrl)
    )
  }

  const removeNewImage = (index) => {
    setNewImages((previous) =>
      previous.filter((_, imageIndex) => imageIndex !== index)
    )
  }

  const addService = () => {
    setServices((previous) => [
      ...previous,
      { name: '', price: '', duration: '' },
    ])
  }

  const updateService = (index, field, value) => {
    setServices((previous) =>
      previous.map((service, serviceIndex) =>
        serviceIndex === index
          ? { ...service, [field]: value }
          : service
      )
    )
  }

  const removeService = (index) => {
    setServices((previous) =>
      previous.filter((_, serviceIndex) => serviceIndex !== index)
    )
  }

  const handleSalonSave = async (e) => {
    e.preventDefault()

    if (!selectedSalon) return

    const validServices = services.filter(
      (service) => service.name.trim()
    )

    const invalidService = validServices.some(
      (service) =>
        service.price === '' ||
        service.duration === '' ||
        Number(service.price) < 0 ||
        Number(service.duration) <= 0
    )

    if (invalidService) {
      setSalonError('Enter a valid price and duration for every service.')
      return
    }

    if (existingImages.length + newImages.length > 5) {
      setSalonError('A salon can have a maximum of 5 photos.')
      return
    }

    try {
      setSavingSalon(true)
      setSalonError('')
      setSalonSuccess('')

      const formData = new FormData()

      Object.entries(form).forEach(([key, value]) => {
        formData.append(key, value)
      })

      formData.append(
        'services',
        JSON.stringify(
          validServices.map((service) => ({
            name: service.name.trim(),
            price: Number(service.price),
            duration: Number(service.duration),
          }))
        )
      )

      formData.append('existingImages', JSON.stringify(existingImages))

      newImages.forEach((file) => {
        formData.append('images', file)
      })

      const response = await API.put(
        `/salons/${selectedSalon._id}`,
        formData
      )

      const updatedSalon = response.data.salon || response.data

      setSelectedSalon(updatedSalon)
      setSalons((previous) =>
        previous.map((salon) =>
          salon._id === updatedSalon._id ? updatedSalon : salon
        )
      )

      setEditing(false)
      setNewImages([])
      setSalonSuccess('Salon details updated successfully.')
    } catch (err) {
      setSalonError(
        err.response?.data?.message || 'Failed to update salon details.'
      )
    } finally {
      setSavingSalon(false)
    }
  }

  const handleAppointmentStatus = async (appointmentId, status) => {
    try {
      setUpdatingId(appointmentId)

      await API.patch(`/appointments/${appointmentId}/status`, {
        status,
      })

      await fetchAppointments()
    } catch (err) {
      alert(
        err.response?.data?.message || 'Failed to update appointment.'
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
          <h2 className="text-xl font-bold text-gray-900">No Salon Found</h2>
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
              Welcome, {selectedSalon?.name}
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

        {/* Salon Selector */}
        {salons.length > 1 && (
          <div className="mt-6 bg-white rounded-2xl shadow-sm p-6">
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Select Your Salon
            </label>

            <select
              value={selectedSalon?._id || ''}
              onChange={(e) => {
                const salon = salons.find(
                  (item) => item._id === e.target.value
                )
                setSelectedSalon(salon || null)
                setSalonSuccess('')
              }}
              className="w-full max-w-md p-3 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-orange-500"
            >
              {salons.map((item) => (
                <option key={item._id} value={item._id}>
                  {item.name} — {item.city}
                </option>
              ))}
            </select>
          </div>
        )}

        {/* Salon Information */}
        {selectedSalon && (
          <div className="mt-8 bg-white rounded-2xl shadow-sm p-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div className="flex items-center gap-3">
                <Scissors className="text-orange-500" size={24} />
                <h2 className="text-xl font-semibold">Salon Information</h2>
              </div>

              <button
                onClick={openEditor}
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-orange-500 text-white hover:bg-orange-600 transition"
              >
                <Pencil size={16} />
                Edit Salon
              </button>
            </div>

            {salonSuccess && (
              <p className="mt-4 text-sm text-green-600">{salonSuccess}</p>
            )}

            <div className="mt-5 grid sm:grid-cols-2 gap-4">
              <p className="text-gray-700">
                <strong>Name:</strong> {selectedSalon.name}
              </p>

              <p className="text-gray-700">
                <strong>City:</strong> {selectedSalon.city}
              </p>

              <p className="text-gray-700 sm:col-span-2">
                <MapPin size={16} className="inline mr-1 text-orange-500" />
                {selectedSalon.address}
              </p>

              <p className="text-gray-700">
                <strong>Phone:</strong> {selectedSalon.phone}
              </p>

              <p className="text-gray-700">
                <strong>Status:</strong>{' '}
                <span className={selectedSalon.isOpen ? 'text-green-600' : 'text-gray-500'}>
                  {selectedSalon.isOpen ? 'Online' : 'Offline'}
                </span>
              </p>
            </div>

            {selectedSalon.images?.length > 0 && (
              <div className="mt-6">
                <h3 className="font-semibold text-gray-800 mb-3">
                  Salon Photos
                </h3>
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                  {selectedSalon.images.map((image, index) => (
                    <img
                      key={image}
                      src={image}
                      alt={`${selectedSalon.name} ${index + 1}`}
                      className="w-full h-28 object-cover rounded-xl"
                    />
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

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
          <div className="mb-5">
            <h2 className="text-2xl font-bold text-gray-900">
              Manage Appointments
            </h2>
            <p className="text-gray-500 mt-1">
              View and manage your customer bookings.
            </p>
          </div>

          {appointmentsLoading ? (
            <div className="bg-white rounded-2xl p-10 flex justify-center items-center">
              <Loader2 className="animate-spin text-orange-500" size={28} />
              <span className="ml-3 text-gray-600">Loading appointments...</span>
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
              <CalendarDays size={42} className="mx-auto text-gray-300 mb-4" />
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

                    {appointment.status === 'Pending' && (
                      <div className="flex gap-3 md:flex-col">
                        <button
                          onClick={() =>
                            handleAppointmentStatus(appointment._id, 'Confirmed')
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
                            handleAppointmentStatus(appointment._id, 'Rejected')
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

      {/* Edit Salon Modal */}
      {editing && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-2xl shadow-xl">
            <div className="sticky top-0 bg-white border-b border-gray-100 p-5 flex items-center justify-between z-10">
              <div>
                <h2 className="text-xl font-bold text-gray-900">Edit Salon</h2>
                <p className="text-sm text-gray-500 mt-1">
                  Update your salon details, services and photos.
                </p>
              </div>
              <button
                type="button"
                onClick={closeEditor}
                disabled={savingSalon}
                className="p-2 rounded-lg hover:bg-gray-100"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSalonSave} className="p-5 space-y-6">
              {salonError && (
                <p className="p-3 rounded-xl bg-red-50 text-red-600 text-sm">
                  {salonError}
                </p>
              )}

              {/* Basic Details */}
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Salon Name</label>
                  <input
                    name="name"
                    value={form.name}
                    onChange={handleFormChange}
                    required
                    className="w-full p-3 border rounded-xl focus:ring-2 focus:ring-orange-500 outline-none"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">City</label>
                  <input
                    name="city"
                    value={form.city}
                    onChange={handleFormChange}
                    required
                    className="w-full p-3 border rounded-xl focus:ring-2 focus:ring-orange-500 outline-none"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-sm font-medium mb-2">Address</label>
                  <input
                    name="address"
                    value={form.address}
                    onChange={handleFormChange}
                    required
                    className="w-full p-3 border rounded-xl focus:ring-2 focus:ring-orange-500 outline-none"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Phone</label>
                  <input
                    name="phone"
                    value={form.phone}
                    onChange={handleFormChange}
                    required
                    className="w-full p-3 border rounded-xl focus:ring-2 focus:ring-orange-500 outline-none"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-sm font-medium mb-2">Description</label>
                  <textarea
                    name="description"
                    value={form.description}
                    onChange={handleFormChange}
                    rows={3}
                    className="w-full p-3 border rounded-xl focus:ring-2 focus:ring-orange-500 outline-none resize-y"
                  />
                </div>
              </div>

              {/* Online / Offline */}
              <label className="flex items-center gap-3 p-4 rounded-xl bg-gray-50 cursor-pointer">
                <input
                  type="checkbox"
                  name="isOpen"
                  checked={form.isOpen}
                  onChange={handleFormChange}
                  className="w-5 h-5 accent-orange-500"
                />
                <span>
                  <strong className="block text-gray-800">Salon is online</strong>
                  <span className="text-sm text-gray-500">
                    Customers can see that your salon is open.
                  </span>
                </span>
              </label>

              {/* Salon Photos */}
              <div>
                <div className="flex items-center justify-between gap-3">
                  <h3 className="font-semibold text-gray-900">Salon Photos</h3>
                  <span className="text-sm text-gray-500">
                    {existingImages.length + newImages.length}/5 photos
                  </span>
                </div>

                <div className="mt-3 grid grid-cols-2 sm:grid-cols-5 gap-3">
                  {existingImages.map((image, index) => (
                    <div key={image} className="relative group">
                      <img
                        src={image}
                        alt={`Salon photo ${index + 1}`}
                        className="w-full h-28 object-cover rounded-xl"
                      />
                      <button
                        type="button"
                        onClick={() => removeExistingImage(image)}
                        className="absolute top-2 right-2 p-1.5 bg-red-500 text-white rounded-full"
                        title="Remove photo"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  ))}

                  {newImages.map((file, index) => (
                    <div key={`${file.name}-${index}`} className="relative">
                      <div className="h-28 rounded-xl border border-dashed border-orange-300 bg-orange-50 flex flex-col items-center justify-center p-2 text-center">
                        <ImagePlus className="text-orange-500" size={22} />
                        <span className="text-xs text-gray-600 mt-2 break-all">
                          {file.name}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeNewImage(index)}
                        className="absolute top-2 right-2 p-1.5 bg-red-500 text-white rounded-full"
                        title="Remove selected photo"
                      >
                        <X size={14} />
                      </button>
                    </div>
                  ))}
                </div>

                {existingImages.length + newImages.length < 5 && (
                  <label className="mt-4 inline-flex items-center gap-2 px-4 py-2.5 border border-orange-300 text-orange-600 rounded-xl cursor-pointer hover:bg-orange-50">
                    <Plus size={17} />
                    Add Photos
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      onChange={addImages}
                      className="hidden"
                    />
                  </label>
                )}

                <p className="text-xs text-gray-500 mt-2">
                  You can keep, remove or add photos. Maximum 5 photos per salon.
                </p>
              </div>

              {/* Services */}
              <div>
                <div className="flex items-center justify-between gap-3">
                  <h3 className="font-semibold text-gray-900">Salon Services</h3>
                  <button
                    type="button"
                    onClick={addService}
                    className="inline-flex items-center gap-1 text-sm font-semibold text-orange-600"
                  >
                    <Plus size={16} />
                    Add Service
                  </button>
                </div>

                <div className="mt-3 space-y-3">
                  {services.map((service, index) => (
                    <div
                      key={index}
                      className="grid grid-cols-1 sm:grid-cols-[2fr_1fr_1fr_auto] gap-2 items-center"
                    >
                      <input
                        value={service.name}
                        onChange={(e) =>
                          updateService(index, 'name', e.target.value)
                        }
                        placeholder="Service name"
                        className="w-full p-3 border rounded-xl outline-none focus:ring-2 focus:ring-orange-500"
                      />

                      <input
                        type="number"
                        min="0"
                        value={service.price}
                        onChange={(e) =>
                          updateService(index, 'price', e.target.value)
                        }
                        placeholder="Price ₹"
                        className="w-full p-3 border rounded-xl outline-none focus:ring-2 focus:ring-orange-500"
                      />

                      <input
                        type="number"
                        min="1"
                        value={service.duration}
                        onChange={(e) =>
                          updateService(index, 'duration', e.target.value)
                        }
                        placeholder="Minutes"
                        className="w-full p-3 border rounded-xl outline-none focus:ring-2 focus:ring-orange-500"
                      />

                      <button
                        type="button"
                        onClick={() => removeService(index)}
                        className="p-3 text-red-500 hover:bg-red-50 rounded-xl"
                        title="Remove service"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  ))}

                  {services.length === 0 && (
                    <p className="text-sm text-gray-500">
                      No services added yet. Click Add Service to create one.
                    </p>
                  )}
                </div>
              </div>

              {/* Save */}
              <div className="flex flex-col-reverse sm:flex-row justify-end gap-3 border-t pt-5">
                <button
                  type="button"
                  onClick={closeEditor}
                  disabled={savingSalon}
                  className="px-5 py-3 rounded-xl border border-gray-300 text-gray-700 hover:bg-gray-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={savingSalon}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-orange-500 text-white font-semibold hover:bg-orange-600 disabled:opacity-60"
                >
                  {savingSalon ? (
                    <Loader2 size={18} className="animate-spin" />
                  ) : (
                    <Save size={18} />
                  )}
                  {savingSalon ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default SalonDashboard

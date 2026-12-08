
import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Plus,
  Trash2,
  Scissors,
  ImagePlus,
  X,
} from 'lucide-react'
import API from '../api/axios'

function SalonRegistration() {
  const navigate = useNavigate()

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [selectedImages, setSelectedImages] = useState([])
  const [imagePreviews, setImagePreviews] = useState([])

  const [form, setForm] = useState({
    name: '',
    description: '',
    address: '',
    city: '',
    phone: '',
    services: [
      { name: '', price: '', duration: '' },
    ],
  })

  useEffect(() => {
    const previews = selectedImages.map((file) =>
      URL.createObjectURL(file)
    )

    setImagePreviews(previews)

    return () => {
      previews.forEach((url) => URL.revokeObjectURL(url))
    }
  }, [selectedImages])

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    })
  }

  const handleImageChange = (e) => {
    const files = Array.from(e.target.files)
    e.target.value = ''

    if (selectedImages.length + files.length > 5) {
      setError('You can upload a maximum of 5 photos.')
      return
    }

    const validFiles = files.every((file) => {
      const validType = [
        'image/jpeg',
        'image/png',
        'image/webp',
      ].includes(file.type)

      return validType && file.size <= 5 * 1024 * 1024
    })

    if (!validFiles) {
      setError('Use JPG, PNG, or WEBP images under 5 MB each.')
      return
    }

    setError('')
    setSelectedImages((prev) => [...prev, ...files])
  }

  const removeImage = (index) => {
    setSelectedImages((prev) =>
      prev.filter((_, i) => i !== index)
    )
  }

  const handleServiceChange = (index, field, value) => {
    const updatedServices = [...form.services]
    updatedServices[index][field] = value

    setForm({
      ...form,
      services: updatedServices,
    })
  }

  const addService = () => {
    setForm({
      ...form,
      services: [
        ...form.services,
        { name: '', price: '', duration: '' },
      ],
    })
  }

  const removeService = (index) => {
    if (form.services.length === 1) return

    setForm({
      ...form,
      services: form.services.filter((_, i) => i !== index),
    })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    const validServices = form.services.every(
      (service) =>
        service.name.trim() &&
        Number(service.price) >= 0 &&
        service.price !== '' &&
        Number(service.duration) > 0
    )

    if (!validServices) {
      setError('Please enter valid details for every service.')
      return
    }

    try {
      setLoading(true)

      const formData = new FormData()

      formData.append('name', form.name)
      formData.append('description', form.description)
      formData.append('address', form.address)
      formData.append('city', form.city)
      formData.append('phone', form.phone)

      formData.append(
        'services',
        JSON.stringify(
          form.services.map((service) => ({
            name: service.name.trim(),
            price: Number(service.price),
            duration: Number(service.duration),
          }))
        )
      )

      selectedImages.forEach((image) => {
        formData.append('images', image)
      })

      await API.post('/salons', formData)

      navigate('/salon-dashboard', { replace: true })
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Failed to register your salon. Please try again.'
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 px-4 py-10">
      <div className="mx-auto max-w-3xl">
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-gray-900 text-white">
            <Scissors size={27} />
          </div>

          <h1 className="text-3xl font-bold text-gray-900">
            Register Your Salon
          </h1>

          <p className="mt-2 text-gray-600">
            Add your salon details to start managing your business on Barbero.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="space-y-6 rounded-2xl bg-white p-6 shadow-sm sm:p-8"
        >
          <div>
            <h2 className="mb-4 text-lg font-semibold text-gray-900">
              Salon Information
            </h2>

            <div className="space-y-4">
              <input
                name="name"
                value={form.name}
                onChange={handleChange}
                placeholder="Salon name"
                required
                className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none focus:border-gray-900"
              />

              <textarea
                name="description"
                value={form.description}
                onChange={handleChange}
                placeholder="Tell customers about your salon"
                rows="3"
                className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none focus:border-gray-900"
              />

              <input
                name="address"
                value={form.address}
                onChange={handleChange}
                placeholder="Full salon address"
                required
                className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none focus:border-gray-900"
              />

              <input
                name="city"
                value={form.city}
                onChange={handleChange}
                placeholder="City"
                required
                className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none focus:border-gray-900"
              />

              <input
                name="phone"
                type="tel"
                value={form.phone}
                onChange={handleChange}
                placeholder="Salon contact number"
                required
                className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none focus:border-gray-900"
              />
            </div>
          </div>

          {/* Salon Photos */}
          <div className="border-t border-gray-100 pt-6">
            <h2 className="text-lg font-semibold text-gray-900">
              Salon Photos
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              Upload up to 5 photos of your salon (JPG, PNG, WEBP).
            </p>

            <label className="mt-4 flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-gray-300 bg-gray-50 px-4 py-8 transition hover:border-gray-900 hover:bg-gray-100">
              <ImagePlus size={32} className="text-gray-500" />

              <span className="mt-3 font-medium text-gray-800">
                Choose Salon Photos
              </span>

              <span className="mt-1 text-xs text-gray-500">
                Maximum 5 photos · 5 MB each
              </span>

              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                multiple
                onChange={handleImageChange}
                className="hidden"
                disabled={selectedImages.length >= 5}
              />
            </label>

            {imagePreviews.length > 0 && (
              <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
                {imagePreviews.map((preview, index) => (
                  <div
                    key={preview}
                    className="group relative overflow-hidden rounded-xl border border-gray-200"
                  >
                    <img
                      src={preview}
                      alt={`Salon preview ${index + 1}`}
                      className="h-36 w-full object-cover"
                    />

                    <button
                      type="button"
                      onClick={() => removeImage(index)}
                      className="absolute right-2 top-2 rounded-full bg-white p-2 text-red-500 shadow hover:bg-red-50"
                      aria-label={`Remove photo ${index + 1}`}
                    >
                      <X size={16} />
                    </button>
                  </div>
                ))}
              </div>
            )}

            <p className="mt-2 text-xs text-gray-500">
              {selectedImages.length} of 5 photos selected
            </p>
          </div>

          {/* Services */}
          <div className="border-t border-gray-100 pt-6">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h2 className="text-lg font-semibold text-gray-900">
                  Services & Pricing
                </h2>
                <p className="mt-1 text-sm text-gray-500">
                  Add the services customers can book.
                </p>
              </div>

              <button
                type="button"
                onClick={addService}
                className="flex items-center gap-2 rounded-lg bg-gray-900 px-3 py-2 text-sm font-medium text-white"
              >
                <Plus size={16} />
                Add
              </button>
            </div>

            <div className="space-y-4">
              {form.services.map((service, index) => (
                <div
                  key={index}
                  className="rounded-xl border border-gray-200 p-4"
                >
                  <div className="mb-3 flex items-center justify-between">
                    <span className="font-medium text-gray-700">
                      Service {index + 1}
                    </span>

                    <button
                      type="button"
                      onClick={() => removeService(index)}
                      disabled={form.services.length === 1}
                      className="text-red-500 disabled:opacity-30"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-3">
                    <input
                      value={service.name}
                      onChange={(e) =>
                        handleServiceChange(index, 'name', e.target.value)
                      }
                      placeholder="Service name"
                      required
                      className="min-w-0 rounded-lg border border-gray-300 px-3 py-3 sm:col-span-3"
                    />

                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      value={service.price}
                      onChange={(e) =>
                        handleServiceChange(index, 'price', e.target.value)
                      }
                      placeholder="Price (₹)"
                      required
                      className="min-w-0 rounded-lg border border-gray-300 px-3 py-3"
                    />

                    <input
                      type="number"
                      min="1"
                      value={service.duration}
                      onChange={(e) =>
                        handleServiceChange(index, 'duration', e.target.value)
                      }
                      placeholder="Minutes"
                      required
                      className="min-w-0 rounded-lg border border-gray-300 px-3 py-3"
                    />

                    <div className="flex items-center text-sm text-gray-500">
                      Duration in minutes
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {error && (
            <div className="rounded-xl bg-red-50 p-3 text-sm text-red-600">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-gray-900 py-4 font-semibold text-white transition hover:bg-gray-800 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? 'Registering Salon...' : 'Register My Salon'}
          </button>
        </form>
      </div>
    </div>
  )
}

export default SalonRegistration

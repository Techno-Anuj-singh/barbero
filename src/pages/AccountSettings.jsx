
import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  User,
  Mail,
  Phone,
  Lock,
  Bell,
  LogOut,
  ArrowLeft,
  Save,
  ShieldCheck
} from 'lucide-react'
import API from '../api/axios'

function AccountSettings() {
  const navigate = useNavigate()

  const [activeTab, setActiveTab] = useState('profile')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  const [profile, setProfile] = useState({
    name: '',
    email: '',
    phone: '',
  })

  const [passwords, setPasswords] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  })

  const [notifications, setNotifications] = useState({
    email: true,
    sms: true,
  })

  useEffect(() => {
    const loadAccountData = async () => {
      try {
        const [profileResponse, notificationResponse] = await Promise.all([
          API.get('/auth/profile'),
          API.get('/auth/notifications'),
        ])

        setProfile({
          name: profileResponse.data.user.name || '',
          email: profileResponse.data.user.email || '',
          phone: profileResponse.data.user.phone || '',
        })

        setNotifications(
          notificationResponse.data.notificationPreferences || {
            email: true,
            sms: true,
          }
        )
      } catch (err) {
        setError(
          err.response?.data?.message ||
          'Unable to load account information.'
        )
      } finally {
        setLoading(false)
      }
    }

    loadAccountData()
  }, [])

  const showMessage = (text) => {
    setMessage(text)
    setError('')
  }

  const handleProfileSave = async (e) => {
    e.preventDefault()
    setSaving(true)
    setMessage('')
    setError('')

    try {
      const response = await API.put('/auth/profile', profile)
      const updatedUser = response.data.user

      setProfile({
        name: updatedUser.name,
        email: updatedUser.email,
        phone: updatedUser.phone,
      })

      const storage = localStorage.getItem('barberoUser')
        ? localStorage
        : sessionStorage

      const storedUser = JSON.parse(
        storage.getItem('barberoUser') || '{}'
      )

      storage.setItem(
        'barberoUser',
        JSON.stringify({
          ...storedUser,
          name: updatedUser.name,
          email: updatedUser.email,
          phone: updatedUser.phone,
        })
      )

      showMessage('Personal information updated successfully.')
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Failed to update personal information.'
      )
    } finally {
      setSaving(false)
    }
  }

  const handlePasswordChange = async (e) => {
    e.preventDefault()
    setMessage('')
    setError('')

    if (passwords.newPassword !== passwords.confirmPassword) {
      setError('New passwords do not match.')
      return
    }

    setSaving(true)

    try {
      const response = await API.put('/auth/change-password', {
        currentPassword: passwords.currentPassword,
        newPassword: passwords.newPassword,
      })

      showMessage(response.data.message)
      setPasswords({
        currentPassword: '',
        newPassword: '',
        confirmPassword: '',
      })
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Failed to change password.'
      )
    } finally {
      setSaving(false)
    }
  }

  const handleNotificationSave = async () => {
    setSaving(true)
    setMessage('')
    setError('')

    try {
      const response = await API.put('/auth/notifications', notifications)
      setNotifications(response.data.notificationPreferences)
      showMessage('Notification preferences saved successfully.')
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Failed to save notification preferences.'
      )
    } finally {
      setSaving(false)
    }
  }

  const handleLogout = () => {
    localStorage.removeItem('barberoToken')
    localStorage.removeItem('barberoUser')
    sessionStorage.removeItem('barberoToken')
    sessionStorage.removeItem('barberoUser')

    navigate('/login', { replace: true })
  }

  const tabs = [
    { id: 'profile', label: 'Personal Information', icon: User },
    { id: 'password', label: 'Change Password', icon: Lock },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'logout', label: 'Logout', icon: LogOut },
  ]

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-gray-500">
        Loading account settings...
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 py-10 px-5">
      <div className="max-w-5xl mx-auto">

        <Link
          to="/profile"
          className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-orange-500 mb-7"
        >
          <ArrowLeft size={17} />
          Back to My Profile
        </Link>

        <div className="mb-8">
          <p className="text-sm font-semibold text-orange-500 uppercase tracking-wider">
            Account
          </p>
          <h1 className="text-3xl md:text-4xl font-extrabold text-gray-900 mt-2">
            Account Settings
          </h1>
          <p className="text-gray-500 mt-2">
            Manage your personal details, security and preferences.
          </p>
        </div>

        {(message || error) && (
          <div className={`mb-6 p-4 rounded-xl text-sm ${
            error
              ? 'bg-red-50 text-red-700 border border-red-200'
              : 'bg-green-50 text-green-700 border border-green-200'
          }`}>
            {error || message}
          </div>
        )}

        <div className="grid md:grid-cols-[250px_1fr] gap-6">

          {/* Settings Navigation */}
          <aside className="bg-white border border-gray-200 rounded-2xl p-3 h-fit">
            {tabs.map((tab) => {
              const Icon = tab.icon

              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    if (tab.id === 'logout') {
                      handleLogout()
                    } else {
                      setActiveTab(tab.id)
                      setMessage('')
                      setError('')
                    }
                  }}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition ${
                    activeTab === tab.id
                      ? 'bg-orange-50 text-orange-600'
                      : 'text-gray-600 hover:bg-gray-50'
                  }`}
                >
                  <Icon size={19} />
                  {tab.label}
                </button>
              )
            })}
          </aside>

          {/* Settings Content */}
          <div className="bg-white border border-gray-200 rounded-2xl p-6 md:p-8">

            {activeTab === 'profile' && (
              <form onSubmit={handleProfileSave}>
                <div className="flex items-center gap-3 mb-7">
                  <User className="text-orange-500" size={24} />
                  <div>
                    <h2 className="text-xl font-bold text-gray-900">
                      Personal Information
                    </h2>
                    <p className="text-sm text-gray-500">
                      Update your account details.
                    </p>
                  </div>
                </div>

                <div className="space-y-5">
                  {[
                    { key: 'name', label: 'Full Name', icon: User, type: 'text' },
                    { key: 'email', label: 'Email Address', icon: Mail, type: 'email' },
                    { key: 'phone', label: 'Phone Number', icon: Phone, type: 'tel' },
                  ].map((field) => {
                    const Icon = field.icon

                    return (
                      <div key={field.key}>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">
                          {field.label}
                        </label>

                        <div className="relative">
                          <Icon className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />

                          <input
                            type={field.type}
                            required
                            value={profile[field.key]}
                            onChange={(e) =>
                              setProfile((prev) => ({
                                ...prev,
                                [field.key]: e.target.value,
                              }))
                            }
                            className="w-full pl-12 pr-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-400"
                          />
                        </div>
                      </div>
                    )
                  })}
                </div>

                <button
                  type="submit"
                  disabled={saving}
                  className="mt-7 inline-flex items-center gap-2 bg-orange-500 hover:bg-orange-600 disabled:opacity-60 text-white px-6 py-3 rounded-xl font-bold text-sm"
                >
                  <Save size={17} />
                  {saving ? 'Saving...' : 'Save Changes'}
                </button>
              </form>
            )}

            {activeTab === 'password' && (
              <form onSubmit={handlePasswordChange}>
                <div className="flex items-center gap-3 mb-7">
                  <ShieldCheck className="text-orange-500" size={25} />
                  <div>
                    <h2 className="text-xl font-bold text-gray-900">
                      Change Password
                    </h2>
                    <p className="text-sm text-gray-500">
                      Keep your account secure.
                    </p>
                  </div>
                </div>

                <div className="space-y-5">
                  {[
                    { key: 'currentPassword', label: 'Current Password' },
                    { key: 'newPassword', label: 'New Password' },
                    { key: 'confirmPassword', label: 'Confirm New Password' },
                  ].map((field) => (
                    <div key={field.key}>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">
                        {field.label}
                      </label>

                      <input
                        type="password"
                        required
                        minLength={6}
                        value={passwords[field.key]}
                        onChange={(e) =>
                          setPasswords((prev) => ({
                            ...prev,
                            [field.key]: e.target.value,
                          }))
                        }
                        className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-400"
                      />
                    </div>
                  ))}
                </div>

                <button
                  type="submit"
                  disabled={saving}
                  className="mt-7 bg-orange-500 hover:bg-orange-600 disabled:opacity-60 text-white px-6 py-3 rounded-xl font-bold text-sm"
                >
                  {saving ? 'Updating...' : 'Update Password'}
                </button>
              </form>
            )}

            {activeTab === 'notifications' && (
              <div>
                <div className="flex items-center gap-3 mb-7">
                  <Bell className="text-orange-500" size={25} />
                  <div>
                    <h2 className="text-xl font-bold text-gray-900">
                      Notification Preferences
                    </h2>
                    <p className="text-sm text-gray-500">
                      Choose how you receive account notifications.
                    </p>
                  </div>
                </div>

                <div className="space-y-5">
                  {[
                    {
                      key: 'email',
                      title: 'Email Notifications',
                      description: 'Receive updates through your registered email.',
                    },
                    {
                      key: 'sms',
                      title: 'SMS Notifications',
                      description: 'Receive updates through your registered phone number.',
                    },
                  ].map((item) => (
                    <label
                      key={item.key}
                      className="flex items-center justify-between gap-4 p-4 border border-gray-200 rounded-xl cursor-pointer"
                    >
                      <div>
                        <p className="font-semibold text-gray-800">
                          {item.title}
                        </p>
                        <p className="text-sm text-gray-500 mt-1">
                          {item.description}
                        </p>
                      </div>

                      <input
                        type="checkbox"
                        checked={notifications[item.key]}
                        onChange={(e) =>
                          setNotifications((prev) => ({
                            ...prev,
                            [item.key]: e.target.checked,
                          }))
                        }
                        className="w-5 h-5 accent-orange-500"
                      />
                    </label>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={handleNotificationSave}
                  disabled={saving}
                  className="mt-7 bg-orange-500 hover:bg-orange-600 disabled:opacity-60 text-white px-6 py-3 rounded-xl font-bold text-sm"
                >
                  {saving ? 'Saving...' : 'Save Preferences'}
                </button>
              </div>
            )}

          </div>
        </div>
      </div>
    </div>
  )
}

export default AccountSettings

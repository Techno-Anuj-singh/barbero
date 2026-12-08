
import { Routes, Route, Outlet, Navigate } from 'react-router-dom'

import Navbar from './components/Navbar'
import Footer from './components/Footer'

import Hero from './components/Hero'
import TrustHighlights from './components/TrustHighlights'
import CategorySection from './components/CategorySection'
import FeaturedSalons from './components/FeaturedSalons'
import HowItWorks from './components/HowItWorks'
import WhyChooseUs from './components/WhyChooseUs'
import PromoSection from './components/PromoSection'

import SalonDetails from './pages/SalonDetails'
import Booking from './pages/Booking'
import MyAppointments from './pages/MyAppointments'
import ExploreSalons from './pages/ExploreSalons'
import Login from './pages/Login'
import Register from './pages/Register'
import CustomerDashboard from './pages/CustomerDashboard'
import About from './pages/About'
import NotFound from './pages/NotFound'
import SalonDashboard from './pages/SalonDashboard'
import SalonRegistration from './pages/SalonRegistration'
import Profile from './pages/Profile'
import AccountSettings from './pages/AccountSettings'

// Homepage sections
function Home() {
  return (
    <>
      <Hero />
      <TrustHighlights />
      <CategorySection />
      <FeaturedSalons />
      <HowItWorks />
      <WhyChooseUs />
      <PromoSection />
    </>
  )
}

// Shared layout
function MainLayout() {
  return (
    <>
      <Navbar />
      <main>
        <Outlet />
      </main>
      <Footer />
    </>
  )
}

// Protected route
function ProtectedRoute({ children, allowedRole }) {
  const token =
    localStorage.getItem('barberoToken') ||
    sessionStorage.getItem('barberoToken')

  const storedUser =
    localStorage.getItem('barberoUser') ||
    sessionStorage.getItem('barberoUser')

  let user = null

  try {
    user = storedUser ? JSON.parse(storedUser) : null
  } catch {
    user = null
  }

  if (!token || !user) {
    return <Navigate to="/login" replace />
  }

  if (allowedRole && user.role !== allowedRole) {
  return <Navigate to="/login" replace />
  }

  return children
}

function App() {
  return (
    <Routes>
      <Route element={<MainLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="/explore" element={<ExploreSalons />} />
        <Route path="/about" element={<About />} />
        <Route path="/salon/:id" element={<SalonDetails />} />
        <Route path="/booking/:id" element={ <ProtectedRoute allowedRole="customer"><Booking/></ProtectedRoute> } />
        <Route
          path="/my-appointments"
          element={
           <ProtectedRoute allowedRole="customer">
            <MyAppointments />
           </ProtectedRoute>
         }
        />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        {/* Customer protected routes */}
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute allowedRole="customer">
              <CustomerDashboard />
            </ProtectedRoute>
          }
        />

        {/* Salon Owner protected route */}
        <Route
           path="/salon-dashboard"
           element={
           <ProtectedRoute allowedRole="barber">
           <SalonDashboard />
           </ProtectedRoute>
          }
        />

        {/* Salon Registration - Barber only */}
        <Route
            path="/salon-registration"
           element={
           <ProtectedRoute allowedRole="barber">
           <SalonRegistration />
            </ProtectedRoute>
          }
        />

        <Route
         path="/profile"
          element={
           <ProtectedRoute>
             <Profile />
           </ProtectedRoute>
         }
        />
        <Route
         path="/account-settings"
         element={
          <ProtectedRoute>
           <AccountSettings />
          </ProtectedRoute>
         }
        />

        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  )
}

export default App

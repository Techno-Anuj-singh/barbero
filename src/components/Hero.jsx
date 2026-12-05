import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Search, MapPin, ArrowRight, ShieldCheck, Clock, Sparkles } from 'lucide-react'

function Hero() {
  const navigate = useNavigate()
  const [locationQuery, setLocationQuery] = useState('')
  const [serviceQuery, setServiceQuery] = useState('')

  const handleSearchSubmit = (e) => {
    e.preventDefault()
    const params = new URLSearchParams()
    if (locationQuery.trim()) {
      params.set('city', locationQuery.trim())
    }
    if (serviceQuery.trim()) {
      params.set('search', serviceQuery.trim())
    }

    if (params.toString()) {
      navigate(`/explore?${params.toString()}`)
    } else {
      navigate('/explore')
    }
  }

  const heroImage =
    'https://images.unsplash.com/photo-1585747860715-2ba37e788b70?w=1200'

  return (
    <section className="relative bg-gray-950 text-white overflow-hidden py-16 lg:py-24 px-6 border-b border-gray-900">

      {/* Background Ambient Glows */}
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-orange-600/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-orange-500/10 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">

          {/* Left Column: Headlines, Supporting Text & Dual Search */}
          <div className="lg:col-span-7 space-y-6">

            {/* Platform Tagline Badge */}
            <div className="inline-flex items-center gap-2 bg-orange-500/10 border border-orange-500/20 px-3.5 py-1.5 rounded-full text-xs font-semibold text-orange-400">
              <Sparkles size={14} className="text-orange-400" />
              <span>Find Your Style. Book Your Barber.</span>
            </div>

            {/* Main Headline */}
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight leading-[1.1] text-white">
              Your Style. <br />
              Your Barber. <br />
              <span className="text-orange-500">Your Time.</span>
            </h1>

            {/* Supporting Text */}
            <p className="text-gray-300 text-base sm:text-lg max-w-xl leading-relaxed">
              Discover trusted salons around you, explore grooming services, compare prices, and book your next appointment — all in one place.
            </p>

            {/* Integrated Dual Search Interface */}
            <form
              onSubmit={handleSearchSubmit}
              className="bg-white/10 backdrop-blur-md p-2.5 sm:p-3 rounded-2xl border border-white/15 shadow-2xl max-w-xl"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-3">
                {/* Location Input */}
                <div className="flex items-center gap-2.5 bg-gray-900/90 px-3.5 py-3 rounded-xl border border-gray-800">
                  <MapPin className="text-orange-500 shrink-0" size={18} />
                  <input
                    type="text"
                    value={locationQuery}
                    onChange={(e) => setLocationQuery(e.target.value)}
                    placeholder="City or area (e.g. Aligarh)"
                    className="w-full bg-transparent text-sm text-white placeholder-gray-400 outline-none"
                  />
                </div>

                {/* Service/Salon Input */}
                <div className="flex items-center gap-2.5 bg-gray-900/90 px-3.5 py-3 rounded-xl border border-gray-800">
                  <Search className="text-orange-500 shrink-0" size={18} />
                  <input
                    type="text"
                    value={serviceQuery}
                    onChange={(e) => setServiceQuery(e.target.value)}
                    placeholder="Salon name or service"
                    className="w-full bg-transparent text-sm text-white placeholder-gray-400 outline-none"
                  />
                </div>
              </div>

              {/* Search Submit Button */}
              <button
                type="submit"
                className="w-full mt-2.5 bg-orange-500 hover:bg-orange-600 text-white font-bold py-3 px-6 rounded-xl text-sm transition shadow-md hover:shadow-orange-500/20 flex items-center justify-center gap-2 cursor-pointer"
              >
                <Search size={16} />
                <span>Find Salons & Book</span>
              </button>
            </form>

            {/* Secondary CTA Links */}
            <div className="flex flex-wrap items-center gap-4 pt-2">
              <Link
                to="/explore"
                className="inline-flex items-center gap-2 text-sm font-bold text-white hover:text-orange-400 transition"
              >
                <span>Browse All Salons</span>
                <ArrowRight size={16} />
              </Link>

              <span className="text-gray-600">•</span>

              <a
                href="#how-it-works"
                className="text-sm font-medium text-gray-400 hover:text-white transition"
              >
                How It Works ↓
              </a>
            </div>

          </div>

          {/* Right Column: Hero Visual Composition */}
          <div className="lg:col-span-5 relative">
            <div className="relative mx-auto max-w-md lg:max-w-none">

              {/* Main Barbershop Image */}
              <div className="rounded-3xl overflow-hidden border border-gray-800 shadow-2xl relative h-[420px] sm:h-[480px] bg-gray-900 group">
                <img
                  src={heroImage}
                  alt="Modern premium barbershop interior"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-gray-950/80 via-transparent to-transparent" />
              </div>

              {/* Floating Badge 1: Verified Salons */}
              <div className="absolute -top-4 -left-4 sm:-left-6 bg-gray-900/95 backdrop-blur-md border border-gray-800 p-3.5 rounded-2xl shadow-xl flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-orange-500/10 text-orange-400 flex items-center justify-center">
                  <ShieldCheck size={22} />
                </div>
                <div>
                  <p className="text-xs font-bold text-white">Verified Salons</p>
                  <p className="text-[11px] text-gray-400">Authentic reviews & pricing</p>
                </div>
              </div>

              {/* Floating Badge 2: Instant Booking */}
              <div className="absolute -bottom-5 -right-4 sm:-right-6 bg-gray-900/95 backdrop-blur-md border border-gray-800 p-3.5 rounded-2xl shadow-xl flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center">
                  <Clock size={22} />
                </div>
                <div>
                  <p className="text-xs font-bold text-white">Instant Slot Booking</p>
                  <p className="text-[11px] text-gray-400">Zero waiting room queues</p>
                </div>
              </div>

            </div>
          </div>

        </div>
      </div>
    </section>
  )
}

export default Hero

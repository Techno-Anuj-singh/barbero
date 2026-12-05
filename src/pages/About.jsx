import { Link } from 'react-router-dom'
import {
  Clock,
  ShieldCheck,
  Sparkles,
  ArrowRight,
  HeartHandshake
} from 'lucide-react'

function About() {
  return (
    <div className="min-h-screen bg-gray-50 py-12 px-6">
      <div className="max-w-6xl mx-auto space-y-16">

        {/* Hero Section */}
        <section className="text-center max-w-3xl mx-auto pt-6">
          <p className="text-orange-500 font-bold text-sm uppercase tracking-widest mb-3">
            About Barbero
          </p>

          <h1 className="text-4xl md:text-5xl font-black text-gray-900 leading-tight">
            Find Your Style. <br className="hidden sm:inline" />
            <span className="text-orange-500">Book Your Barber.</span>
          </h1>

          <p className="text-gray-600 text-base md:text-lg mt-5 leading-relaxed">
            Barbero was created to eliminate the frustration of crowded waiting rooms, unpredictable salon queues, and hidden prices. We connect grooming enthusiasts with top-tier local barbers and salons.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-4 mt-8">
            <Link
              to="/explore"
              className="bg-orange-500 hover:bg-orange-600 text-white font-bold py-3.5 px-8 rounded-xl text-sm transition shadow-md hover:shadow-orange-200 flex items-center gap-2"
            >
              <span>Explore Salons</span>
              <ArrowRight size={16} />
            </Link>
            <Link
              to="/register"
              className="bg-white hover:bg-gray-100 text-gray-800 font-bold py-3.5 px-8 rounded-xl text-sm border border-gray-200 transition"
            >
              Partner With Us
            </Link>
          </div>
        </section>

        {/* The Problem & Our Solution */}
        <section className="bg-white rounded-3xl border border-gray-200 p-8 md:p-12 shadow-sm">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-10 items-center">
            <div>
              <span className="text-xs uppercase font-bold text-orange-500 tracking-wider">
                Our Story
              </span>
              <h2 className="text-2xl md:text-3xl font-extrabold text-gray-900 mt-2 mb-4">
                Redefining the Grooming Experience
              </h2>
              <p className="text-gray-600 text-sm md:text-base leading-relaxed mb-4">
                Whether you're getting a fresh fade before a big interview, a soothing beard trim for the weekend, or a complete hair spa, grooming should be relaxing—not a hassle.
              </p>
              <p className="text-gray-600 text-sm md:text-base leading-relaxed">
                With Barbero, you can browse verified salons in your city, check exact service durations, review honest pricing up-front, and reserve your guaranteed chair in seconds.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="p-5 bg-orange-50/50 border border-orange-100 rounded-2xl text-center">
                <Clock className="text-orange-500 mx-auto mb-2" size={28} />
                <h4 className="font-bold text-gray-900 text-sm">Zero Wait Time</h4>
                <p className="text-xs text-gray-500 mt-1">Direct slot reservation</p>
              </div>

              <div className="p-5 bg-orange-50/50 border border-orange-100 rounded-2xl text-center">
                <ShieldCheck className="text-orange-500 mx-auto mb-2" size={28} />
                <h4 className="font-bold text-gray-900 text-sm">Verified Salons</h4>
                <p className="text-xs text-gray-500 mt-1">Hygienic and reviewed</p>
              </div>

              <div className="p-5 bg-orange-50/50 border border-orange-100 rounded-2xl text-center">
                <Sparkles className="text-orange-500 mx-auto mb-2" size={28} />
                <h4 className="font-bold text-gray-900 text-sm">Clear Pricing</h4>
                <p className="text-xs text-gray-500 mt-1">No surprise add-on fees</p>
              </div>

              <div className="p-5 bg-orange-50/50 border border-orange-100 rounded-2xl text-center">
                <HeartHandshake className="text-orange-500 mx-auto mb-2" size={28} />
                <h4 className="font-bold text-gray-900 text-sm">Pay at Salon</h4>
                <p className="text-xs text-gray-500 mt-1">No advance cards needed</p>
              </div>
            </div>
          </div>
        </section>

        {/* How It Works */}
        <section>
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-xs uppercase font-bold text-orange-500 tracking-wider">
              Simple 4-Step Process
            </span>
            <h2 className="text-3xl font-extrabold text-gray-900 mt-2">
              How Barbero Works
            </h2>
            <p className="text-gray-500 text-sm mt-2">
              From discovery to the styling chair in four easy steps.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bg-white p-6 rounded-3xl border border-gray-200 shadow-sm relative">
              <span className="w-9 h-9 rounded-xl bg-orange-500 text-white font-extrabold flex items-center justify-center text-sm mb-4">
                1
              </span>
              <h3 className="font-bold text-gray-900 text-base mb-2">Discover Salons</h3>
              <p className="text-xs text-gray-500 leading-relaxed">
                Filter by your city, favorite services, and price ranges to find the right parlor near you.
              </p>
            </div>

            <div className="bg-white p-6 rounded-3xl border border-gray-200 shadow-sm relative">
              <span className="w-9 h-9 rounded-xl bg-orange-500 text-white font-extrabold flex items-center justify-center text-sm mb-4">
                2
              </span>
              <h3 className="font-bold text-gray-900 text-base mb-2">Select Services</h3>
              <p className="text-xs text-gray-500 leading-relaxed">
                Choose exactly what you need—from classic fades and beard trims to soothing facials.
              </p>
            </div>

            <div className="bg-white p-6 rounded-3xl border border-gray-200 shadow-sm relative">
              <span className="w-9 h-9 rounded-xl bg-orange-500 text-white font-extrabold flex items-center justify-center text-sm mb-4">
                3
              </span>
              <h3 className="font-bold text-gray-900 text-base mb-2">Pick Time Slot</h3>
              <p className="text-xs text-gray-500 leading-relaxed">
                Choose a convenient morning or evening time slot that fits your schedule with instant lock.
              </p>
            </div>

            <div className="bg-white p-6 rounded-3xl border border-gray-200 shadow-sm relative">
              <span className="w-9 h-9 rounded-xl bg-orange-500 text-white font-extrabold flex items-center justify-center text-sm mb-4">
                4
              </span>
              <h3 className="font-bold text-gray-900 text-base mb-2">Arrive & Enjoy</h3>
              <p className="text-xs text-gray-500 leading-relaxed">
                Walk straight to your reserved station, enjoy your service, and pay directly at the counter.
              </p>
            </div>
          </div>
        </section>

        {/* Call to Action Card */}
        <section className="bg-gray-950 text-white rounded-3xl p-8 md:p-12 text-center shadow-lg relative overflow-hidden">
          <div className="max-w-xl mx-auto space-y-4">
            <h2 className="text-3xl font-extrabold text-white">
              Ready to Upgrade Your Style?
            </h2>
            <p className="text-gray-400 text-sm">
              Explore premier salons, check real service prices, and secure your appointment today.
            </p>
            <div className="pt-4">
              <Link
                to="/explore"
                className="inline-flex items-center gap-2 bg-orange-500 hover:bg-orange-600 text-white font-bold py-3.5 px-8 rounded-xl text-sm transition shadow-md hover:shadow-orange-200"
              >
                <span>Browse All Salons</span>
                <ArrowRight size={16} />
              </Link>
            </div>
          </div>
        </section>

      </div>
    </div>
  )
}

export default About


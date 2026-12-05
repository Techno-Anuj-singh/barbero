import { Link } from 'react-router-dom'
import { ArrowRight, CheckCircle2, Sparkles } from 'lucide-react'

function PromoSection() {
  const promoImage =
    'https://images.unsplash.com/photo-1599351431202-1e0f0137899a?w=900'

  return (
    <section className="py-20 px-6 bg-white">
      <div className="max-w-7xl mx-auto">
        <div className="bg-gray-950 text-white rounded-3xl overflow-hidden border border-gray-900 shadow-2xl">
          <div className="grid grid-cols-1 lg:grid-cols-12 items-center">

            {/* Left Content Column */}
            <div className="p-8 sm:p-12 lg:p-16 lg:col-span-7 space-y-6">
              
              <div className="inline-flex items-center gap-1.5 bg-orange-500/10 border border-orange-500/20 px-3 py-1 rounded-full text-xs font-bold text-orange-400">
                <Sparkles size={13} />
                <span>Elevate Your Daily Routine</span>
              </div>

              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight leading-tight text-white">
                A Better Grooming <br />
                Experience <span className="text-orange-500">Starts Here.</span>
              </h2>

              <p className="text-gray-300 text-sm sm:text-base leading-relaxed max-w-xl">
                Your time matters. Find the right salon and book your next grooming session with confidence. Discover trusted barbers who respect your schedule and your personal style.
              </p>

              {/* Feature Points */}
              <div className="space-y-3 pt-2">
                <div className="flex items-center gap-2.5 text-xs sm:text-sm text-gray-200">
                  <CheckCircle2 size={16} className="text-orange-500 shrink-0" />
                  <span>Real-time slot lock with instant confirmation</span>
                </div>
                <div className="flex items-center gap-2.5 text-xs sm:text-sm text-gray-200">
                  <CheckCircle2 size={16} className="text-orange-500 shrink-0" />
                  <span>Transparent prices and duration estimates</span>
                </div>
                <div className="flex items-center gap-2.5 text-xs sm:text-sm text-gray-200">
                  <CheckCircle2 size={16} className="text-orange-500 shrink-0" />
                  <span>Free and flexible cancellation anytime</span>
                </div>
              </div>

              {/* Action */}
              <div className="pt-4">
                <Link
                  to="/explore"
                  className="inline-flex items-center gap-2 bg-orange-500 hover:bg-orange-600 text-white font-bold py-4 px-8 rounded-xl text-sm transition shadow-lg hover:shadow-orange-500/20 cursor-pointer"
                >
                  <span>Explore Salons</span>
                  <ArrowRight size={16} />
                </Link>
              </div>

            </div>

            {/* Right Image Column */}
            <div className="lg:col-span-5 h-80 sm:h-96 lg:h-full relative min-h-[350px] lg:min-h-[500px]">
              <img
                src={promoImage}
                alt="Expert barber crafting a precision haircut"
                className="w-full h-full object-cover object-center"
              />
              <div className="absolute inset-0 bg-gradient-to-t lg:bg-gradient-to-r from-gray-950 via-transparent to-transparent opacity-90" />
            </div>

          </div>
        </div>
      </div>
    </section>
  )
}

export default PromoSection


import {
  Compass,
  CheckCircle2,
  Clock,
  Sparkles,
  Layers,
  HeartHandshake
} from 'lucide-react'

const reasons = [
  {
    icon: Compass,
    title: 'Find Without Searching Everywhere',
    description:
      'No need to search multiple maps or social media pages. Discover all premier parlors and barbers in your area on a single platform.',
  },
  {
    icon: Sparkles,
    title: 'Compare Prices Before Visiting',
    description:
      'Full visibility into hair, beard, facial, and spa service menus with clear pricing and durations. No mystery fees at the cash register.',
  },
  {
    icon: Clock,
    title: 'Book 24/7 Without Calling',
    description:
      'Schedule your grooming sessions anytime, day or night, without having to call during busy salon working hours.',
  },
  {
    icon: CheckCircle2,
    title: 'Eliminate Unnecessary Waiting',
    description:
      'Skip the crowded benches. Arrive at your confirmed appointment time and walk directly to your prepared grooming chair.',
  },
  {
    icon: Layers,
    title: 'Keep Everything Organized',
    description:
      'Manage all your appointments with your phone and email. Track active visits, view receipts, and cancel freely when plans change.',
  },
  {
    icon: HeartHandshake,
    title: 'Pay In-Person at the Salon',
    description:
      'No card details or pre-payments required to reserve. Pay directly to your barber after you are 100% satisfied with your cut.',
  },
]

function WhyChooseUs() {
  return (
    <section className="py-20 px-6 bg-white border-b border-gray-200">
      <div className="max-w-7xl mx-auto">

        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-16">
          <p className="text-orange-500 font-bold text-xs uppercase tracking-widest mb-2">
            The Barbero Advantage
          </p>
          <h2 className="text-3xl md:text-4xl font-black text-gray-900">
            Why Choose Barbero?
          </h2>
          <p className="text-gray-500 text-sm mt-3 leading-relaxed">
            We are solving the everyday hassles of salon visits so you can focus on looking and feeling your absolute best.
          </p>
        </div>

        {/* 6 Benefits Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {reasons.map((item) => {
            const Icon = item.icon
            return (
              <div
                key={item.title}
                className="p-7 rounded-3xl border border-gray-200 bg-gray-50/50 hover:bg-white hover:border-orange-500/50 hover:shadow-lg transition-all duration-300 flex flex-col justify-between"
              >
                <div>
                  <div className="w-12 h-12 rounded-2xl bg-orange-50 text-orange-500 flex items-center justify-center mb-5 border border-orange-100">
                    <Icon size={22} />
                  </div>
                  <h3 className="text-lg font-bold text-gray-900 mb-2">
                    {item.title}
                  </h3>
                  <p className="text-gray-500 text-xs sm:text-sm leading-relaxed">
                    {item.description}
                  </p>
                </div>
              </div>
            )
          })}
        </div>

      </div>
    </section>
  )
}

export default WhyChooseUs


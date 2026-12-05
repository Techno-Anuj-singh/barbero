import { Search, Scissors, CalendarCheck, ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'

const steps = [
  {
    number: '01',
    title: 'Discover Salons',
    subtitle: 'Search by city, area, or service',
    description:
      'Locate trusted barbershops and salons nearby. View ratings, interior photos, and authentic client reviews.',
    icon: Search,
  },
  {
    number: '02',
    title: 'Choose Services',
    subtitle: 'Transparent prices & durations',
    description:
      'Explore full salon menus. Check exact service prices and durations so there are never any surprise add-ons.',
    icon: Scissors,
  },
  {
    number: '03',
    title: 'Instant Slot Booking',
    subtitle: 'Guaranteed chair & zero wait time',
    description:
      'Pick a date and convenient time slot. Receive instant confirmation with zero advance payments required.',
    icon: CalendarCheck,
  },
]

function HowItWorks() {
  return (
    <section id="how-it-works" className="py-20 px-6 bg-gray-50 border-b border-gray-200 scroll-mt-12">
      <div className="max-w-7xl mx-auto">

        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-16">
          <p className="text-orange-500 font-bold text-xs uppercase tracking-widest mb-2">
            Seamless Experience
          </p>
          <h2 className="text-3xl md:text-4xl font-black text-gray-900">
            How Barbero Works
          </h2>
          <p className="text-gray-500 text-sm mt-3 leading-relaxed">
            Booking your grooming appointment is effortless. In just three simple steps, your chair is reserved.
          </p>
        </div>

        {/* 3 Step Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative">
          {steps.map((step, idx) => {
            const Icon = step.icon
            return (
              <div
                key={step.number}
                className="bg-white rounded-3xl p-8 border border-gray-200 shadow-sm hover:shadow-md transition duration-300 relative flex flex-col justify-between"
              >
                <div>
                  {/* Step Number Badge & Icon */}
                  <div className="flex items-center justify-between mb-6">
                    <span className="text-2xl font-black text-orange-500">
                      {step.number}
                    </span>
                    <div className="w-12 h-12 rounded-2xl bg-orange-50 text-orange-500 flex items-center justify-center border border-orange-100">
                      <Icon size={22} />
                    </div>
                  </div>

                  <h3 className="text-xl font-extrabold text-gray-900 mb-1">
                    {step.title}
                  </h3>

                  <p className="text-xs font-semibold text-orange-600 mb-3">
                    {step.subtitle}
                  </p>

                  <p className="text-gray-500 text-xs sm:text-sm leading-relaxed">
                    {step.description}
                  </p>
                </div>

                {idx < 2 && (
                  <div className="hidden lg:block absolute -right-4 top-1/2 -translate-y-1/2 z-20 text-gray-300">
                    <ArrowRight size={24} />
                  </div>
                )}
              </div>
            )
          })}
        </div>

        {/* Bottom Action */}
        <div className="text-center mt-12">
          <Link
            to="/explore"
            className="inline-flex items-center gap-2 bg-gray-900 hover:bg-orange-500 text-white font-bold py-3.5 px-8 rounded-xl text-sm transition shadow-sm cursor-pointer"
          >
            <span>Start Exploring Now</span>
            <ArrowRight size={16} />
          </Link>
        </div>

      </div>
    </section>
  )
}

export default HowItWorks


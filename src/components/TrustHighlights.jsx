import { MapPin, Scissors, CalendarCheck, ShieldCheck } from 'lucide-react'

const highlights = [
  {
    icon: MapPin,
    title: 'Discover Salons in Your Area',
    description:
      'Search verified grooming parlors and barbershops in your neighborhood with real photos and details.',
  },
  {
    icon: Scissors,
    title: 'Compare Services & Prices',
    description:
      'View transparent service menus, exact pricing, and duration estimates before you step out of your door.',
  },
  {
    icon: CalendarCheck,
    title: 'Book Appointments Online',
    description:
      'Reserve guaranteed time slots directly with immediate backend confirmation and no double-booking.',
  },
  {
    icon: ShieldCheck,
    title: 'Manage Your Bookings Easily',
    description:
      'Search your appointment history with phone and email, track active visits, and cancel whenever plans change.',
  },
]

function TrustHighlights() {
  return (
    <section className="bg-white py-14 px-6 border-b border-gray-200">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {highlights.map((item) => {
            const Icon = item.icon
            return (
              <div
                key={item.title}
                className="flex items-start gap-4 p-4 rounded-2xl transition hover:bg-gray-50/80"
              >
                <div className="w-12 h-12 rounded-xl bg-orange-50 text-orange-500 flex items-center justify-center shrink-0 border border-orange-100 shadow-xs">
                  <Icon size={22} />
                </div>
                <div>
                  <h3 className="font-bold text-gray-900 text-sm mb-1">
                    {item.title}
                  </h3>
                  <p className="text-gray-500 text-xs leading-relaxed">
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

export default TrustHighlights


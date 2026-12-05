import { Link } from 'react-router-dom'
import {
  Scissors,
  UserRound,
  Palette,
  Sparkles,
  Smile,
  Flame,
  ArrowUpRight
} from 'lucide-react'

export const categories = [
  {
    name: 'Haircut',
    icon: Scissors,
    tagline: 'Fades, Crops & Classics',
    image:
      'https://images.unsplash.com/photo-1622286342621-4bd786c2447c?w=600',
  },
  {
    name: 'Beard Styling',
    icon: UserRound,
    tagline: 'Trims, Shaping & Shave',
    image:
      'https://images.unsplash.com/photo-1503951914875-452162b0f3f1?w=600',
  },
  {
    name: 'Hair Coloring',
    icon: Palette,
    tagline: 'Highlights & Full Color',
    image:
      'https://images.unsplash.com/photo-1562322140-8baeececf3df?w=600',
  },
  {
    name: 'Hair Spa',
    icon: Sparkles,
    tagline: 'Nourishing & Scalp Care',
    image:
      'https://images.unsplash.com/photo-1519699047748-de8e457a634e?w=600',
  },
  {
    name: 'Facial',
    icon: Smile,
    tagline: 'Deep Cleansing & Glow',
    image:
      'https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?w=600',
  },
  {
    name: 'Grooming',
    icon: Flame,
    tagline: 'Complete Head-to-Toe',
    image:
      'https://images.unsplash.com/photo-1621605815971-fbc98d665033?w=600',
  },
]

function CategorySection() {
  return (
    <section className="py-20 px-6 bg-gray-50 border-b border-gray-200">
      <div className="max-w-7xl mx-auto">

        {/* Section Heading */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-4">
          <div>
            <p className="text-orange-500 font-bold text-xs uppercase tracking-widest mb-2">
              Services & Treatments
            </p>
            <h2 className="text-3xl md:text-4xl font-black text-gray-900">
              Explore by Category
            </h2>
            <p className="text-gray-500 text-sm mt-2 max-w-xl">
              Choose a grooming category to instantly discover top-rated salons providing that service.
            </p>
          </div>

          <Link
            to="/explore"
            className="text-sm font-bold text-orange-500 hover:text-orange-600 transition flex items-center gap-1 shrink-0"
          >
            <span>View All Categories</span>
            <ArrowUpRight size={16} />
          </Link>
        </div>

        {/* Visual Category Cards Grid */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 sm:gap-6">
          {categories.map((cat) => {
            const Icon = cat.icon
            return (
              <Link
                key={cat.name}
                to={`/explore?category=${encodeURIComponent(cat.name)}`}
                className="group relative h-64 rounded-3xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-500 flex flex-col justify-end p-5 border border-gray-200"
              >
                {/* Background Photo with Zoom on Hover */}
                <img
                  src={cat.image}
                  alt={cat.name}
                  className="absolute inset-0 w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                />

                {/* Dark Gradient Overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-gray-950 via-gray-950/60 to-transparent opacity-85 group-hover:opacity-90 transition-opacity" />

                {/* Content */}
                <div className="relative z-10 text-white">
                  <div className="w-10 h-10 rounded-xl bg-orange-500 text-white flex items-center justify-center mb-3 shadow-md group-hover:bg-white group-hover:text-orange-500 transition-colors">
                    <Icon size={18} />
                  </div>

                  <h3 className="font-extrabold text-base text-white group-hover:text-orange-400 transition-colors">
                    {cat.name}
                  </h3>

                  <p className="text-[11px] text-gray-300 mt-1 line-clamp-1">
                    {cat.tagline}
                  </p>
                </div>
              </Link>
            )
          })}
        </div>

      </div>
    </section>
  )
}

export default CategorySection

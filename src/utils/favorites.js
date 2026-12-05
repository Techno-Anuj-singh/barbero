// Utility to persist and sync favorite salon IDs using localStorage

const FAVORITES_KEY = 'barbero_favorite_salons'

export const getFavorites = () => {
  try {
    const raw = localStorage.getItem(FAVORITES_KEY)
    return raw ? JSON.parse(raw) : []
  } catch (err) {
    console.error('Failed to read favorites from localStorage:', err)
    return []
  }
}

export const isFavoriteSalon = (salonId) => {
  if (!salonId) return false
  const favorites = getFavorites()
  return favorites.includes(salonId)
}

export const toggleFavoriteSalon = (salonId) => {
  if (!salonId) return false
  try {
    const favorites = getFavorites()
    let updated = []
    let added = false

    if (favorites.includes(salonId)) {
      updated = favorites.filter((id) => id !== salonId)
      added = false
    } else {
      updated = [...favorites, salonId]
      added = true
    }

    localStorage.setItem(FAVORITES_KEY, JSON.stringify(updated))
    // Dispatch a custom window event so all open components can sync immediately
    window.dispatchEvent(new Event('barbero_favorites_updated'))
    return added
  } catch (err) {
    console.error('Failed to update favorites in localStorage:', err)
    return false
  }
}


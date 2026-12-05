
import axios from 'axios'

const API = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
})

// Automatically attach the login token to API requests
API.interceptors.request.use((config) => {
  const token =
    localStorage.getItem('barberoToken') ||
    sessionStorage.getItem('barberoToken')

  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }

  return config
})

export default API

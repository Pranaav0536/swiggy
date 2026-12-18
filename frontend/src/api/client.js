const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000'

export function getAuthToken() {
  return localStorage.getItem('foodtrust_jwt_token') || ''
}

export function setAuthToken(token) {
  if (token) {
    localStorage.setItem('foodtrust_jwt_token', token)
  } else {
    localStorage.removeItem('foodtrust_jwt_token')
  }
}

export async function apiFetch(path, options = {}) {
  const token = getAuthToken()
  const headers = { ...(options.headers || {}) }
  if (token && !headers.Authorization) {
    headers.Authorization = `Bearer ${token}`
  }

  const res = await fetch(`${API_BASE_URL}/api${path}`, {
    ...options,
    headers,
  })
  if (!res.ok) {
    const errBody = await res.json().catch(() => ({}))
    throw new Error(errBody.detail || `HTTP ${res.status}`)
  }
  return res.json()
}

export async function loginUser(email, password) {
  const data = await apiFetch('/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  })
  setAuthToken(data.access_token)
  return data
}

export async function fetchRestaurants({ q = '', maxPrice = null, verifiedOnly = false } = {}) {
  const params = new URLSearchParams()
  if (q) params.set('q', q)
  if (maxPrice && Number.isFinite(maxPrice)) params.set('max_price', String(maxPrice))
  if (verifiedOnly) params.set('verified_only', 'true')
  const qs = params.toString()
  return apiFetch(`/restaurants${qs ? `?${qs}` : ''}`)
}

export async function fetchRestaurantById(id) {
  return apiFetch(`/restaurants/${id}`)
}

export async function fetchComplaints() {
  return apiFetch('/complaints')
}

export async function submitComplaintForm({ restaurantId, orderId, category, description, photoFile }) {
  const formData = new FormData()
  formData.append('restaurant_id', restaurantId)
  formData.append('order_id', orderId)
  formData.append('category', category)
  formData.append('description', description)
  if (photoFile) {
    formData.append('photo', photoFile)
  }
  return apiFetch('/complaints', {
    method: 'POST',
    body: formData,
  })
}

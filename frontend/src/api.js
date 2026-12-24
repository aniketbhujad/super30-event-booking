async function request(path, options = {}) {
  const res = await fetch(`/api${path}`, {
    ...options,
    headers: options.body ? { 'Content-Type': 'application/json' } : undefined,
    body: options.body ? JSON.stringify(options.body) : undefined,
  })
  if (!res.ok) {
    const problem = await res.json().catch(() => ({}))
    throw new Error(problem.detail || `Request failed (${res.status}). Is the backend running?`)
  }
  return res.status === 204 ? null : res.json()
}

export const api = {
  events: (q = '', category = '') => request(`/events?${new URLSearchParams({ q, category })}`),
  event: (id) => request(`/events/${id}`),
  createEvent: (body) => request('/events', { method: 'POST', body }),
  updateEvent: (id, body) => request(`/events/${id}`, { method: 'PUT', body }),
  deleteEvent: (id) => request(`/events/${id}`, { method: 'DELETE' }),
  book: (body) => request('/bookings', { method: 'POST', body }),
  bookings: (email) => request(`/bookings?${new URLSearchParams({ email })}`),
  cancel: (id, email) => request(`/bookings/${id}?${new URLSearchParams({ email })}`, { method: 'DELETE' }),
}

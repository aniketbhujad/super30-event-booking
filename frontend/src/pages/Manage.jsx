import { useCallback, useEffect, useState } from 'react'
import { api } from '../api.js'
import { CATEGORIES, money, when } from '../utils.jsx'

const BLANK = { title: '', description: '', category: 'Music', venue: '', startsAt: '', price: 499, totalSeats: 100 }

// <input type="datetime-local"> needs local time without a zone.
const toInput = (iso) => {
  const d = new Date(iso)
  return new Date(d - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16)
}

export default function Manage() {
  const [events, setEvents] = useState([])
  const [form, setForm] = useState(null)
  const [error, setError] = useState('')

  const load = useCallback(() => api.events().then(setEvents).catch((e) => setError(e.message)), [])
  useEffect(() => { load() }, [load])

  const open = (value) => { setError(''); setForm(value) }
  const field = (name) => ({ value: form[name], required: true, onChange: (e) => setForm({ ...form, [name]: e.target.value }) })

  async function save(e) {
    e.preventDefault()
    const body = { ...form, startsAt: new Date(form.startsAt).toISOString(), price: Number(form.price), totalSeats: Number(form.totalSeats) }
    try {
      await (form.id ? api.updateEvent(form.id, body) : api.createEvent(body))
      open(null)
      await load()
    } catch (err) {
      setError(err.message)
    }
  }

  async function remove(event) {
    if (!window.confirm(`Delete "${event.title}"?`)) return
    setError('')
    try {
      await api.deleteEvent(event.id)
      await load()
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <div className="wrap page">
      <div className="row">
        <h1>Manage events</h1>
        <button className="btn" onClick={() => open(BLANK)}>+ New event</button>
      </div>
      {error && !form && <p className="alert">{error}</p>}

      <div className="card table">
        <table>
          <thead><tr><th>Event</th><th>When</th><th>Price</th><th>Booked</th><th><span className="sr">Actions</span></th></tr></thead>
          <tbody>
            {events.map((e) => (
              <tr key={e.id}>
                <td><strong>{e.title}</strong><br /><small className="muted">{e.category} · {e.venue}</small></td>
                <td>{when(e.startsAt)}</td>
                <td>{money(e.price)}</td>
                <td>{e.bookedSeats} / {e.totalSeats}</td>
                <td className="actions">
                  <button className="link" onClick={() => open({ ...e, startsAt: toInput(e.startsAt) })}>Edit</button>
                  <button className="link danger" onClick={() => remove(e)}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {events.length === 0 && <p className="empty">No events yet.</p>}
      </div>

      {form && (
        <div className="overlay" onClick={(e) => e.target === e.currentTarget && open(null)}>
          <form className="card modal" onSubmit={save}>
            <h2>{form.id ? 'Edit event' : 'New event'}</h2>
            <label>Title<input maxLength={120} {...field('title')} /></label>
            <label>Description<textarea rows={3} maxLength={2000} {...field('description')} /></label>
            <div className="two">
              <label>Category<select {...field('category')}>{CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select></label>
              <label>Venue<input maxLength={160} {...field('venue')} /></label>
              <label>Date and time<input type="datetime-local" {...field('startsAt')} /></label>
              <label>Price (₹)<input type="number" min="0" step="0.01" {...field('price')} /></label>
              <label>Total seats<input type="number" min="1" max="100000" {...field('totalSeats')} /></label>
            </div>
            {error && <p className="alert">{error}</p>}
            <div className="row end">
              <button type="button" className="btn ghost" onClick={() => open(null)}>Close</button>
              <button className="btn">Save event</button>
            </div>
          </form>
        </div>
      )}
    </div>
  )
}

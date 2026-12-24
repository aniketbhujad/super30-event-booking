import { useCallback, useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { api } from '../api.js'
import { Cover, Seats, money, when, savedEmail, saveEmail } from '../utils.jsx'

export default function EventDetails() {
  const { id } = useParams()
  const [event, setEvent] = useState(null)
  const [form, setForm] = useState({ name: '', email: savedEmail(), seats: 1 })
  const [ticket, setTicket] = useState(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const load = useCallback(() => api.event(id).then(setEvent).catch((e) => setError(e.message)), [id])
  useEffect(() => { load() }, [load])

  if (!event) return <div className="wrap empty">{error || 'Loading…'}</div>

  const max = Math.min(10, event.availableSeats)
  const seats = Math.min(form.seats, Math.max(max, 1))
  const closed = new Date(event.startsAt) <= new Date()

  async function submit(e) {
    e.preventDefault()
    setBusy(true)
    setError('')
    try {
      const booking = await api.book({ eventId: event.id, name: form.name, email: form.email, seats })
      saveEmail(form.email)
      setTicket(booking)
    } catch (err) {
      setError(err.message)
    } finally {
      await load()
      setBusy(false)
    }
  }

  return (
    <div className="wrap detail">
      <section>
        <Link to="/" className="back">← All events</Link>
        <Cover event={event} large />
        <span className="tag">{event.category}</span>
        <h1>{event.title}</h1>
        <p className="muted">{when(event.startsAt)} · {event.venue}</p>
        <p>{event.description}</p>
      </section>

      <aside className="card panel">
        {ticket ? (
          <div className="ticket">
            <span className="tick">✓</span>
            <h2>You're going!</h2>
            <p>{ticket.seats} seat(s) for {ticket.eventTitle}</p>
            <code>{ticket.reference}</code>
            <p><strong>{money(ticket.total)}</strong></p>
            <Link className="btn" to="/bookings">View my bookings</Link>
            <button className="btn ghost" onClick={() => setTicket(null)}>Book more</button>
          </div>
        ) : (
          <form onSubmit={submit}>
            <div className="row"><h2>{money(event.price)}</h2><span className="muted">per seat</span></div>
            <Seats event={event} />
            <label>Your name
              <input required maxLength={80} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            </label>
            <label>Email
              <input required type="email" maxLength={160} value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
            </label>
            <div className="row">
              <span>Seats</span>
              <div className="stepper">
                <button type="button" aria-label="Fewer seats" disabled={seats <= 1} onClick={() => setForm({ ...form, seats: seats - 1 })}>−</button>
                <b>{seats}</b>
                <button type="button" aria-label="More seats" disabled={seats >= max} onClick={() => setForm({ ...form, seats: seats + 1 })}>+</button>
              </div>
            </div>
            <div className="row total"><span>Total</span><strong>{money(event.price * seats)}</strong></div>
            {error && <p className="alert">{error}</p>}
            <button className="btn" disabled={busy || closed || max === 0}>
              {max === 0 ? 'Sold out' : closed ? 'Booking closed' : busy ? 'Reserving…' : 'Reserve tickets'}
            </button>
            <small className="muted center">Demo app: no payment is taken.</small>
          </form>
        )}
      </aside>
    </div>
  )
}

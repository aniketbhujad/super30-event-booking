import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../api.js'
import { money, when, savedEmail, saveEmail } from '../utils.jsx'

export default function MyBookings() {
  const [email, setEmail] = useState(savedEmail())
  const [shownFor, setShownFor] = useState('')
  const [list, setList] = useState(null)
  const [error, setError] = useState('')

  async function load(address) {
    setError('')
    try {
      setList(await api.bookings(address))
      setShownFor(address)
      saveEmail(address)
    } catch (e) {
      setError(e.message)
    }
  }

  useEffect(() => { if (savedEmail()) load(savedEmail()) }, [])

  async function cancel(booking) {
    if (!window.confirm(`Cancel booking ${booking.reference}?`)) return
    try {
      await api.cancel(booking.id, shownFor)
      await load(shownFor)
    } catch (e) {
      setError(e.message)
    }
  }

  return (
    <div className="wrap page narrow">
      <h1>My bookings</h1>
      <p className="muted">Enter the email you booked with.</p>
      <form className="inline" onSubmit={(e) => { e.preventDefault(); load(email) }}>
        <input required type="email" aria-label="Email" placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} />
        <button className="btn">Show history</button>
      </form>
      {error && <p className="alert">{error}</p>}
      {list?.length === 0 && <p className="empty">No bookings yet. <Link to="/">Find an event</Link></p>}
      {list?.map((b) => (
        <article key={b.id} className={`card booking ${b.status === 'CANCELLED' ? 'cancelled' : ''}`}>
          <div>
            <h3><Link to={`/events/${b.eventId}`}>{b.eventTitle}</Link></h3>
            <p className="muted">{when(b.startsAt)} · {b.venue}</p>
            <code>{b.reference}</code>
          </div>
          <div className="right">
            <span className={`status ${b.status}`}>{b.status.toLowerCase()}</span>
            <strong>{b.seats} seat(s) · {money(b.total)}</strong>
            {b.status === 'CONFIRMED' && <button className="link danger" onClick={() => cancel(b)}>Cancel booking</button>}
          </div>
        </article>
      ))}
    </div>
  )
}

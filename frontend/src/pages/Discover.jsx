import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../api.js'
import { CATEGORIES, Cover, Seats, money, when } from '../utils.jsx'

export default function Discover() {
  const [q, setQ] = useState('')
  const [category, setCategory] = useState('')
  const [events, setEvents] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    let stale = false
    const timer = setTimeout(() => {
      api.events(q, category)
        .then((data) => { if (!stale) { setEvents(data); setError('') } })
        .catch((e) => { if (!stale) setError(e.message) })
    }, 200)
    return () => { stale = true; clearTimeout(timer) }
  }, [q, category])

  return (
    <>
      <section className="hero">
        <div className="wrap">
          <h1>Find your next <em>unforgettable</em> evening.</h1>
          <p>Concerts, meetups, workshops and more. Reserve your seat in under a minute.</p>
          <input className="search" type="search" aria-label="Search events" placeholder="Search by event or venue"
            value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
      </section>

      <div className="wrap">
        <div className="chips">
          {['', ...CATEGORIES].map((c) => (
            <button key={c} className={c === category ? 'chip on' : 'chip'} onClick={() => setCategory(c)}>
              {c || 'All events'}
            </button>
          ))}
        </div>

        {error && <p className="alert">{error}</p>}
        {!events && !error && <p className="empty">Loading events…</p>}
        {events?.length === 0 && <p className="empty">No events match your search.</p>}

        <div className="grid">
          {events?.map((e) => (
            <Link to={`/events/${e.id}`} className="card event" key={e.id}>
              <Cover event={e} />
              <div className="body">
                <span className="tag">{e.category}</span>
                <h3>{e.title}</h3>
                <p className="muted">{when(e.startsAt)}<br />{e.venue}</p>
                <Seats event={e} />
                <div className="row">
                  <strong>{money(e.price)}</strong>
                  <span className="more">{e.availableSeats ? 'Book now →' : 'View →'}</span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </>
  )
}

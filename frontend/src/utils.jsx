export const CATEGORIES = ['Music', 'Tech', 'Comedy', 'Workshop', 'Sports', 'Food']

const ICONS = { Music: '🎧', Tech: '💻', Comedy: '🎤', Workshop: '🏺', Sports: '🏃', Food: '🍜' }

export const money = (n) =>
  Number(n) === 0 ? 'Free' : new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 2, minimumFractionDigits: 0 }).format(n)

export const when = (iso) =>
  new Date(iso).toLocaleString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })

export function Cover({ event, large }) {
  const date = new Date(event.startsAt)
  return (
    <div className={`cover c-${CATEGORIES.includes(event.category) ? event.category : 'Other'} ${large ? 'large' : ''}`}>
      <span className="date"><b>{date.getDate()}</b>{date.toLocaleString('en', { month: 'short' })}</span>
      <span className="art" aria-hidden="true">{ICONS[event.category] || '🎟️'}</span>
    </div>
  )
}

export function Seats({ event }) {
  const { availableSeats: left, totalSeats: total } = event
  const state = left === 0 ? 'out' : left / total <= 0.2 ? 'low' : 'ok'
  return (
    <div className={`seats ${state}`}>
      <div className="bar"><i style={{ width: `${((total - left) / total) * 100}%` }} /></div>
      <small>{left === 0 ? 'Sold out' : `${left} of ${total} seats left`}</small>
    </div>
  )
}

// Remembering the last email is a convenience only, so storage errors are ignored.
export const savedEmail = () => { try { return localStorage.getItem('eh-email') || '' } catch { return '' } }
export const saveEmail = (v) => { try { localStorage.setItem('eh-email', v) } catch { /* private mode */ } }

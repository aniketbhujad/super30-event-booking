import { createRoot } from 'react-dom/client'
import { BrowserRouter, NavLink, Route, Routes, Link } from 'react-router-dom'
import '@fontsource-variable/plus-jakarta-sans'
import './styles.css'
import Discover from './pages/Discover.jsx'
import EventDetails from './pages/EventDetails.jsx'
import MyBookings from './pages/MyBookings.jsx'
import Manage from './pages/Manage.jsx'

function App() {
  return (
    <BrowserRouter>
      <header className="nav">
        <div className="wrap nav-row">
          <Link to="/" className="brand"><span className="hex" />EventHive</Link>
          <nav>
            <NavLink to="/" end>Discover</NavLink>
            <NavLink to="/bookings">My bookings</NavLink>
            <NavLink to="/manage">Manage</NavLink>
          </nav>
        </div>
      </header>
      <main>
        <Routes>
          <Route path="/" element={<Discover />} />
          <Route path="/events/:id" element={<EventDetails />} />
          <Route path="/bookings" element={<MyBookings />} />
          <Route path="/manage" element={<Manage />} />
          <Route path="*" element={<div className="wrap empty">Page not found.</div>} />
        </Routes>
      </main>
      <footer className="wrap">EventHive · React, Spring Boot and MySQL</footer>
    </BrowserRouter>
  )
}

createRoot(document.getElementById('root')).render(<App />)

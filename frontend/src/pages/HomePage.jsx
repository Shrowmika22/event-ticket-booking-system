import { useEffect, useState } from "react";
import { ArrowRight, CalendarDays, MapPin, ShieldCheck, Ticket } from "lucide-react";
import { Link } from "react-router-dom";
import api from "../api";

export default function HomePage() {
  const [events, setEvents] = useState([]);

  useEffect(() => {
    api.get("/events")
      .then(({ data }) => setEvents(data.slice(0, 3)))
      .catch(() => setEvents([]));
  }, []);

  return (
    <div className="home">
      <section className="hero">
        <div className="hero-copy">
          <span className="eyebrow">Discover extraordinary moments</span>
          <h1>Go where the <em>energy is.</em></h1>
          <p>Discover exceptional concerts, festivals, sports and cultural events. Find it. Book it. Be there.</p>
          <div className="hero-actions">
            <Link className="button" to="/events">Browse events <ArrowRight size={18} /></Link>
            <Link className="button secondary" to="/register">Create account</Link>
          </div>
          <div className="hero-proof">
            <span className="proof-avatars" aria-hidden="true"><i>AM</i><i>JR</i><i>LK</i></span>
            <span><strong>Trusted booking</strong><small>Secure, instant tickets</small></span>
          </div>
        </div>
        <div className="hero-stage" aria-label="Featured live event">
          <div className="stage-glow"></div>
          <div className="stage-card">
            <div className="stage-image">
              <span className="live-pill">Featured event</span>
              <div className="stage-light light-one"></div>
              <div className="stage-light light-two"></div>
              <Ticket size={54} strokeWidth={1.4} />
            </div>
            <div className="stage-copy">
              <span>This season</span>
              <strong>Something unforgettable is waiting</strong>
              <Link to="/events">Explore now <ArrowRight size={15} /></Link>
            </div>
          </div>
        </div>
      </section>

      {events.length > 0 && (
        <section className="home-events">
          <div className="section-heading">
            <div><span className="eyebrow">Popular near you</span><h2>Featured events</h2></div>
            <Link to="/events">View all <ArrowRight size={16} /></Link>
          </div>
          <div className="event-grid">
            {events.map((event) => (
              <Link className="event-card" to={`/events/${event.id}`} key={event.id}>
                <div className={`event-accent accent-${event.category.toLowerCase().replace(/[^a-z]/g, "")}`}>
                  <span>{event.category}</span>
                  <strong>{new Date(event.event_date).getDate()}</strong>
                  <small>{new Date(event.event_date).toLocaleDateString(undefined, { month: "short" }).toUpperCase()}</small>
                </div>
                <div className="event-content">
                  <h2>{event.name}</h2>
                  <p><CalendarDays size={16} /> {new Date(event.event_date).toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" })}</p>
                  <p><MapPin size={16} /> {event.venue}</p>
                  <div className="card-footer"><strong>From ${Number(event.ticket_price).toFixed(2)}</strong><span>{event.available_seats} available</span></div>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      <section className="feature-grid">
        <article><span className="feature-icon"><CalendarDays /></span><h2>Curated experiences</h2><p>Explore standout events selected for every interest and occasion.</p></article>
        <article><span className="feature-icon"><Ticket /></span><h2>Instant confirmation</h2><p>Reserve seats in seconds and manage every ticket from one place.</p></article>
        <article><span className="feature-icon"><ShieldCheck /></span><h2>Secure reservations</h2><p>Protected accounts and reliable, real-time seat availability.</p></article>
      </section>
    </div>
  );
}

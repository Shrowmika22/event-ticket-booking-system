import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Calendar, MapPin, Search } from "lucide-react";
import api from "../api";

export default function EventsPage() {
  const [events, setEvents] = useState([]);
  const [filters, setFilters] = useState({ name: "", venue: "", category: "", min_price: "", max_price: "" });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = async (params = {}) => {
    setLoading(true);
    setError("");
    try {
      const endpoint = Object.values(params).some(Boolean) ? "/events/search" : "/events";
      const { data } = await api.get(endpoint, { params });
      setEvents(data);
    } catch {
      setError("Unable to load events.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const submit = (event) => {
    event.preventDefault();
    load(filters);
  };

  return (
    <div className="page">
      <div className="page-heading">
        <div><span className="eyebrow">Explore live experiences</span><h1>Discover events</h1></div>
      </div>
      <form className="filter-bar" onSubmit={submit}>
        <label><Search size={16} /> Name<input value={filters.name} onChange={(e) => setFilters({ ...filters, name: e.target.value })} /></label>
        <label>Venue<input value={filters.venue} onChange={(e) => setFilters({ ...filters, venue: e.target.value })} /></label>
        <label>Category<input value={filters.category} onChange={(e) => setFilters({ ...filters, category: e.target.value })} /></label>
        <label>Min $<input type="number" min="0" value={filters.min_price} onChange={(e) => setFilters({ ...filters, min_price: e.target.value })} /></label>
        <label>Max $<input type="number" min="0" value={filters.max_price} onChange={(e) => setFilters({ ...filters, max_price: e.target.value })} /></label>
        <button className="button" type="submit">Search</button>
      </form>
      {error && <div className="alert error">{error}</div>}
      {loading ? <div className="loading">Loading events...</div> : (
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
                <p><Calendar size={16} /> {new Date(event.event_date).toLocaleString()}</p>
                <p><MapPin size={16} /> {event.venue}</p>
                <div className="card-footer"><strong>${Number(event.ticket_price).toFixed(2)}</strong><span>{event.available_seats} seats left</span></div>
              </div>
            </Link>
          ))}
          {!events.length && <div className="empty">No upcoming events match your search.</div>}
        </div>
      )}
    </div>
  );
}

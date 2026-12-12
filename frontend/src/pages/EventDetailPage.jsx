import { useEffect, useState } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import { Calendar, MapPin } from "lucide-react";
import api from "../api";
import { useAuth } from "../context/AuthContext";

export default function EventDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [event, setEvent] = useState(null);
  const [tickets, setTickets] = useState(1);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    api.get(`/events/${id}`).then(({ data }) => setEvent(data)).catch(() => setError("Event not found."));
  }, [id]);

  const started = event && new Date(event.event_date) <= new Date();
  const bookingDisabled = !event || started || event.available_seats < 1;

  const book = async () => {
    setError("");
    setSuccess("");
    if (!user) return navigate("/login");
    try {
      await api.post(`/events/${id}/book`, { tickets });
      setSuccess("Booking confirmed.");
      const { data } = await api.get(`/events/${id}`);
      setEvent(data);
    } catch (err) {
      setError(err.response?.data?.detail || "Unable to complete booking.");
    }
  };

  if (!event) return <div className="loading">{error || "Loading event..."}</div>;
  return (
    <div className="detail page">
      <Link className="back" to="/events">Back to events</Link>
      <div className="detail-card">
        <div className="detail-main">
          <span className="event-category">{event.category}</span>
          <h1>{event.name}</h1>
          <p className="event-description">{event.description}</p>
          <p><Calendar size={18} /> {new Date(event.event_date).toLocaleString()}</p>
          <p><MapPin size={18} /> {event.venue}</p>
        </div>
        <aside className="booking-panel">
          {error && <div className="alert error">{error}</div>}
          {success && <div className="alert success">{success}</div>}
          <span>Ticket price</span>
          <strong className="price">${Number(event.ticket_price).toFixed(2)}</strong>
          <label>Quantity
            <input type="number" min="1" max={event.available_seats} value={tickets} onChange={(e) => setTickets(Number(e.target.value))} />
          </label>
          <div className="total"><span>Total</span><strong>${(Number(event.ticket_price) * tickets).toFixed(2)}</strong></div>
          <button className="button" onClick={book} disabled={bookingDisabled || !Number.isInteger(tickets)}>
            {started ? "Event started" : event.available_seats < 1 ? "Sold out" : "Book tickets"}
          </button>
          <p className="seat-count">{event.available_seats} seats available</p>
        </aside>
      </div>
    </div>
  );
}

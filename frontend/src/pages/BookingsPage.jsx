import { useEffect, useState } from "react";
import { Calendar, Ticket } from "lucide-react";
import api from "../api";

export default function BookingsPage() {
  const [bookings, setBookings] = useState([]);
  const [message, setMessage] = useState("");

  const load = () => api.get("/bookings/me").then(({ data }) => setBookings(data));
  useEffect(() => { load(); }, []);

  const cancel = async (id) => {
    setMessage("");
    try {
      await api.post(`/bookings/${id}/cancel`);
      setMessage("Booking cancelled and seats restored.");
      load();
    } catch (err) {
      setMessage(err.response?.data?.detail || "Unable to cancel booking.");
    }
  };

  return (
    <div className="page">
      <div className="page-heading"><div><span className="eyebrow">Your reservations</span><h1>My bookings</h1></div></div>
      {message && <div className="alert">{message}</div>}
      <div className="booking-list">
        {bookings.map((booking) => (
          <article className="booking-row" key={booking.id}>
            <div className="booking-icon"><Ticket /></div>
            <div className="booking-info">
              <h2>{booking.event?.name || `Event #${booking.event_id}`}</h2>
              <p><Calendar size={15} /> {booking.event?.event_date ? new Date(booking.event.event_date).toLocaleString() : "Date unavailable"}</p>
              <span>{booking.ticket_count} ticket(s) - ${Number(booking.total_price).toFixed(2)}</span>
            </div>
            <div className="booking-status">
              <span className={`status ${booking.status}`}>{booking.status}</span>
              {booking.status === "confirmed" && (
                <button className="button danger" onClick={() => cancel(booking.id)}>Cancel</button>
              )}
            </div>
          </article>
        ))}
        {!bookings.length && <div className="empty">You have no bookings yet.</div>}
      </div>
    </div>
  );
}

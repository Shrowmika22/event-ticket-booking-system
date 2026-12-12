import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Edit3, Plus, Trash2 } from "lucide-react";
import api from "../api";

export default function AdminPage() {
  const [events, setEvents] = useState([]);
  const [message, setMessage] = useState("");

  const load = () => api.get("/events").then(({ data }) => setEvents(data));
  useEffect(() => { load(); }, []);

  const remove = async (id) => {
    if (!window.confirm("Delete this event?")) return;
    try {
      await api.delete(`/events/${id}`);
      setMessage("Event deleted.");
      load();
    } catch (err) {
      setMessage(err.response?.data?.detail || "Unable to delete event.");
    }
  };

  return (
    <div className="page">
      <div className="page-heading">
        <div><span className="eyebrow">Operations</span><h1>Admin dashboard</h1></div>
        <Link className="button" to="/admin/events/new"><Plus size={18} /> Create event</Link>
      </div>
      {message && <div className="alert">{message}</div>}
      <div className="admin-table">
        <div className="table-head"><span>Event</span><span>Venue</span><span>Seats</span><span>Price</span><span></span></div>
        {events.map((event) => (
          <div className="table-row" key={event.id}>
            <strong>{event.name}<small>{event.event_code}</small></strong>
            <span>{event.venue}</span>
            <span>{event.available_seats}</span>
            <span>${Number(event.ticket_price).toFixed(2)}</span>
            <div className="row-actions">
              <Link className="icon-button" to={`/admin/events/${event.id}/edit`} aria-label="Edit event"><Edit3 size={16} /></Link>
              <button className="icon-button danger" onClick={() => remove(event.id)} aria-label="Delete event"><Trash2 size={16} /></button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import api from "../api";

const empty = {
  event_code: "", name: "", venue: "", category: "", event_date: "",
  ticket_price: "", available_seats: "", description: "",
};

export default function EventFormPage() {
  const { id } = useParams();
  const editing = Boolean(id);
  const navigate = useNavigate();
  const [form, setForm] = useState(empty);
  const [error, setError] = useState("");

  useEffect(() => {
    if (editing) api.get(`/events/${id}`).then(({ data }) => {
      setForm({
        ...data,
        event_date: data.event_date ? new Date(data.event_date).toISOString().slice(0, 16) : "",
      });
    });
  }, [editing, id]);

  const update = (event) => setForm({ ...form, [event.target.name]: event.target.value });

  const submit = async (event) => {
    event.preventDefault();
    setError("");
    const payload = {
      ...form,
      ticket_price: String(form.ticket_price),
      available_seats: Number(form.available_seats),
      event_date: new Date(form.event_date).toISOString(),
    };
    try {
      if (editing) await api.put(`/events/${id}`, payload);
      else await api.post("/events", payload);
      navigate("/admin");
    } catch (err) {
      setError(err.response?.data?.detail || "Unable to save event.");
    }
  };

  return (
    <div className="page form-page">
      <form className="event-form" onSubmit={submit}>
        <span className="eyebrow">{editing ? "Update listing" : "New listing"}</span>
        <h1>{editing ? "Edit event" : "Create event"}</h1>
        {error && <div className="alert error">{error}</div>}
        <div className="form-grid">
          <label>Event code<input name="event_code" value={form.event_code} onChange={update} required /></label>
          <label>Name<input name="name" value={form.name} onChange={update} required /></label>
          <label>Venue<input name="venue" value={form.venue} onChange={update} required /></label>
          <label>Category<input name="category" value={form.category} onChange={update} required /></label>
          <label>Event date and time<input name="event_date" type="datetime-local" value={form.event_date} onChange={update} required /></label>
          <label>Ticket price<input name="ticket_price" type="number" min="0.01" step="0.01" value={form.ticket_price} onChange={update} required /></label>
          <label>Available seats<input name="available_seats" type="number" min="0" value={form.available_seats} onChange={update} required /></label>
        </div>
        <label>Description<textarea name="description" value={form.description} onChange={update} required /></label>
        <button className="button" type="submit">{editing ? "Save changes" : "Create event"}</button>
      </form>
    </div>
  );
}

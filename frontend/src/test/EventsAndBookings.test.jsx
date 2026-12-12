import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";

vi.mock("../api", () => ({
  default: {
    get: vi.fn(),
    post: vi.fn(),
  },
}));

import api from "../api";
import EventsPage from "../pages/EventsPage";
import BookingsPage from "../pages/BookingsPage";

describe("events and bookings", () => {
  it("renders event cards", async () => {
    api.get.mockResolvedValueOnce({ data: [{
      id: 1, name: "Test Concert", category: "Music", venue: "Arena",
      event_date: "2030-01-01T18:00:00Z", ticket_price: "25.00", available_seats: 8,
    }] });
    render(<MemoryRouter><EventsPage /></MemoryRouter>);
    expect(await screen.findByText("Test Concert")).toBeInTheDocument();
  });

  it("searches events", async () => {
    api.get.mockResolvedValueOnce({ data: [] });
    render(<MemoryRouter><EventsPage /></MemoryRouter>);
    await waitFor(() => expect(api.get).toHaveBeenCalled());
    fireEvent.change(screen.getByLabelText(/Name/i), { target: { value: "Concert" } });
    api.get.mockResolvedValueOnce({ data: [] });
    fireEvent.click(screen.getByRole("button", { name: "Search" }));
    await waitFor(() => expect(api.get).toHaveBeenCalledWith("/events/search", { params: { name: "Concert", venue: "", category: "", min_price: "", max_price: "" } }));
  });

  it("renders and cancels bookings", async () => {
    api.get.mockResolvedValueOnce({ data: [{
      id: 3, event_id: 1, ticket_count: 2, total_price: "50.00", status: "confirmed",
      event: { name: "Test Concert", event_date: "2030-01-01T18:00:00Z" },
    }] });
    api.post.mockResolvedValueOnce({ data: {} });
    api.get.mockResolvedValueOnce({ data: [] });
    render(<MemoryRouter><BookingsPage /></MemoryRouter>);
    expect(await screen.findByText("Test Concert")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Cancel" }));
    await waitFor(() => expect(api.post).toHaveBeenCalledWith("/bookings/3/cancel"));
  });
});

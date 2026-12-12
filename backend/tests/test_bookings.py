from datetime import datetime, timedelta, timezone

import pytest

from conftest import admin_headers, login


def create_event(client, admin, code="EVT-BOOK", seats=10, price="49.50"):
    headers = admin_headers(client, admin)
    response = client.post("/api/events", headers=headers, json={
        "event_code": code,
        "name": "Booking Event",
        "venue": "Test Hall",
        "category": "Music",
        "event_date": (datetime.now(timezone.utc) + timedelta(days=10)).isoformat(),
        "ticket_price": price,
        "available_seats": seats,
        "description": "Test booking event",
    })
    assert response.status_code == 201
    return response.json()["id"]


def test_success_booking_total_and_seat_deduction(client, admin, user):
    event_id = create_event(client, admin)
    headers = login(client, user.email)
    response = client.post(f"/api/events/{event_id}/book", headers=headers, json={"tickets": 3})
    assert response.status_code == 201
    assert response.json()["total_price"] == "148.50"
    event = client.get(f"/api/events/{event_id}").json()
    assert event["available_seats"] == 7


@pytest.mark.parametrize("tickets", [0, -1, 1.5, "2", None])
def test_invalid_ticket_counts(client, admin, user, tickets):
    event_id = create_event(client, admin)
    headers = login(client, user.email)
    response = client.post(f"/api/events/{event_id}/book", headers=headers, json={"tickets": tickets})
    assert 422 == response.status_code


def test_exceed_seats(client, admin, user):
    event_id = create_event(client, admin, seats=2)
    response = client.post(
        f"/api/events/{event_id}/book",
        headers=login(client, user.email),
        json={"tickets": 3},
    )
    assert response.status_code == 409

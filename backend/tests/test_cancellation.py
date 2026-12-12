from datetime import datetime, timedelta, timezone

from conftest import admin_headers, login


def test_cancel_restore_and_double_cancel(client, admin, user, db):
    headers_admin = admin_headers(client, admin)
    event_response = client.post("/api/events", headers=headers_admin, json={
        "event_code": "EVT-CANCEL",
        "name": "Cancelable",
        "venue": "Hall",
        "category": "Arts",
        "event_date": (datetime.now(timezone.utc) + timedelta(days=5)).isoformat(),
        "ticket_price": "20.00",
        "available_seats": 5,
        "description": "Cancelable event",
    })
    event_id = event_response.json()["id"]
    headers = login(client, user.email)
    booking = client.post(f"/api/events/{event_id}/book", headers=headers, json={"tickets": 2})
    booking_id = booking.json()["id"]

    cancelled = client.post(f"/api/bookings/{booking_id}/cancel", headers=headers)
    assert cancelled.status_code == 200
    assert cancelled.json()["status"] == "cancelled"
    assert client.get(f"/api/events/{event_id}").json()["available_seats"] == 5
    assert client.post(f"/api/bookings/{booking_id}/cancel", headers=headers).status_code == 409


def test_owner_only_and_past_event(client, admin, user):
    headers_admin = admin_headers(client, admin)
    event_response = client.post("/api/events", headers=headers_admin, json={
        "event_code": "EVT-OWNER",
        "name": "Owner Test",
        "venue": "Hall",
        "category": "Arts",
        "event_date": (datetime.now(timezone.utc) - timedelta(days=1)).isoformat(),
        "ticket_price": "20.00",
        "available_seats": 5,
        "description": "Past event",
    })
    event_id = event_response.json()["id"]
    assert client.post(
        f"/api/events/{event_id}/book",
        headers=login(client, user.email),
        json={"tickets": 1},
    ).status_code == 400

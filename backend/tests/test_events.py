from datetime import datetime, timedelta, timezone

from conftest import admin_headers


def event_payload(code="EVT-NEW", name="Tech Expo"):
    return {
        "event_code": code,
        "name": name,
        "venue": "City Arena",
        "category": "Technology",
        "event_date": (datetime.now(timezone.utc) + timedelta(days=20)).isoformat(),
        "ticket_price": "75.50",
        "available_seats": 100,
        "description": "A great technology event",
    }


def test_admin_create_and_normal_user_rejected(client, admin, user):
    headers = admin_headers(client, admin)
    response = client.post("/api/events", headers=headers, json=event_payload())
    assert response.status_code == 201

    from conftest import login
    headers = login(client, user.email)
    assert client.post("/api/events", headers=headers, json=event_payload("EVT-X")).status_code == 403


def test_list_upcoming(client, future_event):
    response = client.get("/api/events")
    assert response.status_code == 200
    assert any(event["event_code"] == future_event.event_code for event in response.json())


def test_search_name_category_and_venue(client, admin):
    headers = admin_headers(client, admin)
    client.post("/api/events", headers=headers, json=event_payload())
    assert client.get("/api/events/search", params={"name": "Tech"}).json()
    assert client.get("/api/events/search", params={"category": "Technology"}).json()
    assert client.get("/api/events/search", params={"venue": "Arena"}).json()


def test_search_date_and_price(client, admin):
    headers = admin_headers(client, admin)
    payload = event_payload()
    client.post("/api/events", headers=headers, json=payload)
    assert client.get("/api/events/search", params={"min_price": 70, "max_price": 80}).json()
    assert client.get("/api/events/search", params={
        "date_from": (datetime.now(timezone.utc) + timedelta(days=10)).isoformat()
    }).json()


def test_duplicate_code_update_and_delete(client, admin):
    headers = admin_headers(client, admin)
    first = client.post("/api/events", headers=headers, json=event_payload("EVT-1"))
    assert first.status_code == 201
    assert client.post("/api/events", headers=headers, json=event_payload("EVT-1")).status_code == 409
    event_id = first.json()["id"]
    assert client.put(f"/api/events/{event_id}", headers=headers, json={"name": "Updated"}).status_code == 200
    assert client.delete(f"/api/events/{event_id}", headers=headers).status_code == 204

from conftest import login


def test_register_success(client):
    response = client.post("/api/auth/register", json={
        "name": "New User", "email": "new@test.com", "password": "Password123"
    })
    assert response.status_code == 201
    assert "password" not in response.json()
    assert "password_hash" not in response.json()


def test_duplicate_email(client):
    payload = {"name": "New User", "email": "new@test.com", "password": "Password123"}
    assert client.post("/api/auth/register", json=payload).status_code == 201
    assert client.post("/api/auth/register", json=payload).status_code == 409


def test_login_success_and_wrong_password(client, user):
    assert client.post("/api/auth/login", json={"email": user.email, "password": "Password123"}).status_code == 200
    assert client.post("/api/auth/login", json={"email": user.email, "password": "wrong"}).status_code == 401


def test_invalid_token_and_protected_endpoint(client):
    assert client.get("/api/bookings/me", headers={"Authorization": "Bearer invalid"}).status_code == 401
    assert client.get("/api/bookings/me").status_code == 401


def test_me(client, user):
    headers = login(client, user.email)
    assert client.get("/api/auth/me", headers=headers).json()["email"] == user.email

from datetime import datetime, timedelta, timezone

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from app.auth import hash_password
from app.database import Base, get_db
from app.main import app
from app.models import User, Event


@pytest.fixture()
def db():
    engine = create_engine(
        "sqlite://",
        connect_args={"check_same_thread": False},
        poolclass=StaticPool,
    )
    Base.metadata.create_all(bind=engine)
    Session = sessionmaker(autocommit=False, autoflush=False, bind=engine)
    session = Session()
    yield session
    session.close()


@pytest.fixture()
def client(db):
    def override_db():
        yield db

    app.dependency_overrides[get_db] = override_db
    with TestClient(app) as test_client:
        yield test_client
    app.dependency_overrides.clear()


@pytest.fixture()
def admin(db):
    user = User(name="Admin", email="admin@test.com", password_hash=hash_password("Password123"), role="admin")
    db.add(user)
    db.commit()
    db.refresh(user)
    return user


@pytest.fixture()
def user(db):
    account = User(name="Test User", email="user@test.com", password_hash=hash_password("Password123"), role="user")
    db.add(account)
    db.commit()
    db.refresh(account)
    return account


def login(client, email="user@test.com", password="Password123"):
    response = client.post("/api/auth/login", json={"email": email, "password": password})
    assert response.status_code == 200
    return {"Authorization": f"Bearer {response.json()['access_token']}"}


def admin_headers(client, admin):
    response = client.post("/api/auth/login", json={"email": admin.email, "password": "Password123"})
    assert response.status_code == 200
    return {"Authorization": f"Bearer {response.json()['access_token']}"}


@pytest.fixture()
def future_event(db):
    event = Event(
        event_code="EVT-001",
        name="Future Conference",
        venue="Central Hall",
        category="Conference",
        event_date=(datetime.now(timezone.utc) + timedelta(days=30)).replace(tzinfo=None),
        ticket_price="49.50",
        available_seats=10,
        description="A future event",
    )
    db.add(event)
    db.commit()
    db.refresh(event)
    return event

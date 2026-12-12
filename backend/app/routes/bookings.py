from datetime import datetime, timezone
from decimal import Decimal

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import update
from sqlalchemy.orm import Session, joinedload

from ..database import get_db
from ..dependencies import get_current_user
from ..models import Booking, Event, User
from ..schemas import BookingCreate, BookingResponse


router = APIRouter(prefix="/api", tags=["Bookings"])


def event_is_started(event: Event) -> bool:
    event_date = event.event_date
    if event_date.tzinfo is None:
        event_date = event_date.replace(tzinfo=timezone.utc)
    return event_date <= datetime.now(timezone.utc)


@router.post("/events/{event_id}/book", response_model=BookingResponse, status_code=status.HTTP_201_CREATED)
def book_event(event_id: int, payload: BookingCreate, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    db.execute(update(Event).where(Event.id == event_id).values(available_seats=Event.available_seats))
    event = db.get(Event, event_id)
    if not event:
        db.rollback()
        raise HTTPException(status_code=404, detail="Event not found")
    if event_is_started(event):
        db.rollback()
        raise HTTPException(status_code=400, detail="Booking is closed because the event has started")
    if event.available_seats < payload.tickets:
        db.rollback()
        raise HTTPException(status_code=409, detail="Not enough seats available")

    updated = db.execute(
        update(Event)
        .where(Event.id == event_id, Event.available_seats >= payload.tickets)
        .values(available_seats=Event.available_seats - payload.tickets)
    )
    if updated.rowcount != 1:
        db.rollback()
        raise HTTPException(status_code=409, detail="Not enough seats available")

    booking = Booking(
        user_id=user.id,
        event_id=event.id,
        ticket_count=payload.tickets,
        total_price=(Decimal(str(event.ticket_price)) * payload.tickets).quantize(Decimal("0.01")),
        status="confirmed",
    )
    db.add(booking)
    db.commit()
    db.refresh(booking)
    booking.event = db.get(Event, event.id)
    return booking


@router.post("/bookings/{booking_id}/cancel", response_model=BookingResponse)
def cancel_booking(booking_id: int, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    booking = db.get(Booking, booking_id)
    if not booking:
        raise HTTPException(status_code=404, detail="Booking not found")
    if booking.user_id != user.id:
        raise HTTPException(status_code=403, detail="Only the booking owner can cancel it")
    if booking.status == "cancelled":
        raise HTTPException(status_code=409, detail="Booking is already cancelled")
    event = db.get(Event, booking.event_id)
    if event_is_started(event):
        raise HTTPException(status_code=400, detail="Cancellation is closed after the event starts")

    event.available_seats += booking.ticket_count
    booking.status = "cancelled"
    db.commit()
    db.refresh(booking)
    booking.event = event
    return booking


@router.get("/bookings/me", response_model=list[BookingResponse])
def my_bookings(db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    return (
        db.query(Booking)
        .options(joinedload(Booking.event))
        .filter(Booking.user_id == user.id)
        .order_by(Booking.booking_date.desc())
        .all()
    )

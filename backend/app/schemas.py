from datetime import datetime
from decimal import Decimal
from typing import Optional

from pydantic import BaseModel, EmailStr, Field, ConfigDict


class UserCreate(BaseModel):
    name: str = Field(min_length=2, max_length=120)
    email: EmailStr
    password: str = Field(min_length=8, max_length=128)


class UserLogin(BaseModel):
    email: EmailStr
    password: str


class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"


class UserResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    name: str
    email: str
    role: str
    created_at: datetime


class EventCreate(BaseModel):
    event_code: str = Field(min_length=1, max_length=50)
    name: str = Field(min_length=1, max_length=180)
    venue: str = Field(min_length=1, max_length=180)
    category: str = Field(min_length=1, max_length=80)
    event_date: datetime
    ticket_price: Decimal = Field(gt=0, max_digits=10, decimal_places=2)
    available_seats: int = Field(ge=0)
    description: str = Field(min_length=1, max_length=2000)


class EventUpdate(BaseModel):
    event_code: Optional[str] = Field(default=None, min_length=1, max_length=50)
    name: Optional[str] = Field(default=None, min_length=1, max_length=180)
    venue: Optional[str] = Field(default=None, min_length=1, max_length=180)
    category: Optional[str] = Field(default=None, min_length=1, max_length=80)
    event_date: Optional[datetime] = None
    ticket_price: Optional[Decimal] = Field(default=None, gt=0, max_digits=10, decimal_places=2)
    available_seats: Optional[int] = Field(default=None, ge=0)
    description: Optional[str] = Field(default=None, min_length=1, max_length=2000)


class EventResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    event_code: str
    name: str
    venue: str
    category: str
    event_date: datetime
    ticket_price: Decimal
    available_seats: int
    description: str
    created_at: datetime


class BookingCreate(BaseModel):
    tickets: int = Field(strict=True, ge=1)


class BookingResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    user_id: int
    event_id: int
    ticket_count: int
    total_price: Decimal
    booking_date: datetime
    status: str
    event: Optional[EventResponse] = None

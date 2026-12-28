from datetime import datetime
from typing import Optional
from pydantic import BaseModel, ConfigDict, Field, field_validator

from app.schemas.auth import PHONE_PATTERN


class AddressBase(BaseModel):
    label: str = Field(default="Home", min_length=1, max_length=60)
    recipient_name: str = Field(..., min_length=2, max_length=120)
    phone: str = Field(..., min_length=7, max_length=30)
    street_address: str = Field(..., min_length=4, max_length=255)
    apartment: Optional[str] = Field(default=None, max_length=120)
    city: str = Field(..., min_length=2, max_length=100)
    state: Optional[str] = Field(default=None, max_length=100)
    postal_code: str = Field(..., min_length=3, max_length=20)
    delivery_instructions: Optional[str] = Field(default=None, max_length=500)
    is_default: bool = False

    @field_validator("phone")
    @classmethod
    def check_phone(cls, v: str) -> str:
        cleaned = v.strip()
        if not PHONE_PATTERN.match(cleaned):
            raise ValueError("Enter a valid phone number.")
        return cleaned


class AddressCreate(AddressBase):
    pass


class AddressUpdate(BaseModel):
    label: Optional[str] = Field(default=None, min_length=1, max_length=60)
    recipient_name: Optional[str] = Field(default=None, min_length=2, max_length=120)
    phone: Optional[str] = Field(default=None, min_length=7, max_length=30)
    street_address: Optional[str] = Field(default=None, min_length=4, max_length=255)
    apartment: Optional[str] = Field(default=None, max_length=120)
    city: Optional[str] = Field(default=None, min_length=2, max_length=100)
    state: Optional[str] = Field(default=None, max_length=100)
    postal_code: Optional[str] = Field(default=None, min_length=3, max_length=20)
    delivery_instructions: Optional[str] = Field(default=None, max_length=500)
    is_default: Optional[bool] = None


class AddressOut(AddressBase):
    model_config = ConfigDict(from_attributes=True)

    id: int
    user_id: int
    created_at: datetime
    updated_at: datetime

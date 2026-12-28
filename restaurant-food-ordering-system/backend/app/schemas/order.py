from datetime import datetime
from decimal import Decimal
from typing import Any, Dict, List, Literal, Optional
from pydantic import BaseModel, ConfigDict, EmailStr, Field, field_validator

from app.schemas.auth import PHONE_PATTERN

OrderStatusLiteral = Literal[
    "Pending",
    "Confirmed",
    "Preparing",
    "Ready",
    "Out for Delivery",
    "Delivered",
    "Cancelled",
]


class OrderItemInput(BaseModel):
    product_id: int = Field(..., gt=0)
    quantity: int = Field(..., ge=1, le=50)
    customizations: Optional[Dict[str, str]] = None
    special_instructions: Optional[str] = Field(default=None, max_length=300)


class DeliveryAddressInput(BaseModel):
    label: str = Field(default="Home", min_length=1, max_length=60)
    recipient_name: str = Field(..., min_length=2, max_length=120)
    phone: str = Field(..., min_length=7, max_length=30)
    street_address: str = Field(..., min_length=4, max_length=255)
    apartment: Optional[str] = Field(default=None, max_length=120)
    city: str = Field(..., min_length=2, max_length=100)
    state: Optional[str] = Field(default=None, max_length=100)
    postal_code: str = Field(..., min_length=3, max_length=20)
    delivery_instructions: Optional[str] = Field(default=None, max_length=500)

    @field_validator("phone")
    @classmethod
    def check_phone(cls, v: str) -> str:
        cleaned = v.strip()
        if not PHONE_PATTERN.match(cleaned):
            raise ValueError("Enter a valid delivery contact phone number.")
        return cleaned


class OrderPreviewRequest(BaseModel):
    items: List[OrderItemInput] = Field(..., min_length=1)


class OrderPreviewItem(BaseModel):
    product_id: int
    product_name: str
    unit_price: Decimal
    quantity: int
    line_total: Decimal
    is_available: bool
    customizations: Optional[Dict[str, str]] = None
    special_instructions: Optional[str] = None


class OrderPreviewResponse(BaseModel):
    items: List[OrderPreviewItem]
    subtotal: Decimal
    delivery_fee: Decimal
    free_delivery_threshold: Decimal
    tax_rate: Decimal
    tax_amount: Decimal
    total_amount: Decimal
    unavailable_product_ids: List[int] = Field(default_factory=list)


class OrderCreate(BaseModel):
    idempotency_key: str = Field(..., min_length=8, max_length=100)
    items: List[OrderItemInput] = Field(..., min_length=1)
    customer_name: str = Field(..., min_length=2, max_length=120)
    customer_email: EmailStr
    customer_phone: str = Field(..., min_length=7, max_length=30)
    address_id: Optional[int] = Field(default=None, gt=0)
    delivery_address: Optional[DeliveryAddressInput] = None
    save_address: bool = False
    delivery_notes: Optional[str] = Field(default=None, max_length=500)
    payment_method: Literal["cash_on_delivery", "test_card"] = "cash_on_delivery"
    payment_reference: Optional[str] = Field(default=None, max_length=120)

    @field_validator("customer_phone")
    @classmethod
    def check_customer_phone(cls, v: str) -> str:
        cleaned = v.strip()
        if not PHONE_PATTERN.match(cleaned):
            raise ValueError("Enter a valid phone number.")
        return cleaned


class OrderStatusUpdate(BaseModel):
    status: OrderStatusLiteral


class OrderItemOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    product_id: Optional[int]
    product_name: str
    product_image_url: Optional[str]
    is_veg: bool
    unit_price: Decimal
    quantity: int
    line_total: Decimal
    customizations: Optional[Dict[str, Any]] = None
    special_instructions: Optional[str] = None


class OrderOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    order_number: str
    user_id: int
    address_id: Optional[int]
    status: str
    payment_method: str
    payment_status: str
    payment_reference: Optional[str]
    customer_name: str
    customer_email: str
    customer_phone: str
    delivery_address_snapshot: Dict[str, Any]
    delivery_notes: Optional[str]
    subtotal: Decimal
    delivery_fee: Decimal
    tax_rate: Decimal
    tax_amount: Decimal
    total_amount: Decimal
    items: List[OrderItemOut]
    created_at: datetime
    updated_at: datetime


class AdminStatsOut(BaseModel):
    total_orders: int
    active_orders: int
    delivered_orders: int
    total_revenue: Decimal
    total_customers: int
    total_products: int
    recent_orders: List[OrderOut]

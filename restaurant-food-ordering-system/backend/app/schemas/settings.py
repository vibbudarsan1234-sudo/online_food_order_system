from datetime import datetime
from decimal import Decimal
from typing import Optional
from pydantic import BaseModel, ConfigDict, Field


class RestaurantSettingsBase(BaseModel):
    restaurant_name: str = Field(..., min_length=2, max_length=140)
    delivery_fee: Decimal = Field(..., ge=0, max_digits=10, decimal_places=2)
    free_delivery_threshold: Decimal = Field(..., ge=0, max_digits=10, decimal_places=2)
    tax_rate: Decimal = Field(..., ge=0, le=50, max_digits=5, decimal_places=2)
    is_accepting_orders: bool = True
    estimated_delivery_minutes: int = Field(default=35, ge=5, le=180)


class RestaurantSettingsUpdate(BaseModel):
    restaurant_name: Optional[str] = Field(default=None, min_length=2, max_length=140)
    delivery_fee: Optional[Decimal] = Field(default=None, ge=0, max_digits=10, decimal_places=2)
    free_delivery_threshold: Optional[Decimal] = Field(
        default=None, ge=0, max_digits=10, decimal_places=2
    )
    tax_rate: Optional[Decimal] = Field(default=None, ge=0, le=50, max_digits=5, decimal_places=2)
    is_accepting_orders: Optional[bool] = None
    estimated_delivery_minutes: Optional[int] = Field(default=None, ge=5, le=180)


class RestaurantSettingsOut(RestaurantSettingsBase):
    model_config = ConfigDict(from_attributes=True)

    id: int
    updated_at: datetime

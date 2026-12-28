from datetime import datetime
from decimal import Decimal
from typing import List, Optional
from pydantic import BaseModel, ConfigDict, Field


class CustomizationChoice(BaseModel):
    label: str = Field(..., min_length=1, max_length=80)
    price_delta: Decimal = Field(default=Decimal("0.00"), ge=0, max_digits=8, decimal_places=2)


class CustomizationGroup(BaseModel):
    name: str = Field(..., min_length=1, max_length=80)
    required: bool = False
    choices: List[CustomizationChoice] = Field(default_factory=list)


class CategoryBase(BaseModel):
    name: str = Field(..., min_length=2, max_length=80)
    description: Optional[str] = Field(default=None, max_length=255)
    display_order: int = Field(default=0, ge=0, le=1000)
    is_active: bool = True


class CategoryCreate(CategoryBase):
    pass


class CategoryUpdate(BaseModel):
    name: Optional[str] = Field(default=None, min_length=2, max_length=80)
    description: Optional[str] = Field(default=None, max_length=255)
    display_order: Optional[int] = Field(default=None, ge=0, le=1000)
    is_active: Optional[bool] = None


class CategoryOut(CategoryBase):
    model_config = ConfigDict(from_attributes=True)

    id: int
    slug: str
    created_at: datetime
    updated_at: datetime


class ProductBase(BaseModel):
    category_id: int = Field(..., gt=0)
    name: str = Field(..., min_length=2, max_length=140)
    description: str = Field(..., min_length=10, max_length=2000)
    price: Decimal = Field(..., gt=0, max_digits=10, decimal_places=2)
    image_url: str = Field(..., min_length=1, max_length=500)
    is_veg: bool = True
    is_available: bool = True
    is_featured: bool = False
    prep_time_minutes: int = Field(default=20, ge=1, le=240)
    calories: Optional[int] = Field(default=None, ge=0, le=5000)
    customization_options: Optional[List[CustomizationGroup]] = None


class ProductCreate(ProductBase):
    pass


class ProductUpdate(BaseModel):
    category_id: Optional[int] = Field(default=None, gt=0)
    name: Optional[str] = Field(default=None, min_length=2, max_length=140)
    description: Optional[str] = Field(default=None, min_length=10, max_length=2000)
    price: Optional[Decimal] = Field(default=None, gt=0, max_digits=10, decimal_places=2)
    image_url: Optional[str] = Field(default=None, min_length=1, max_length=500)
    is_veg: Optional[bool] = None
    is_available: Optional[bool] = None
    is_featured: Optional[bool] = None
    prep_time_minutes: Optional[int] = Field(default=None, ge=1, le=240)
    calories: Optional[int] = Field(default=None, ge=0, le=5000)
    customization_options: Optional[List[CustomizationGroup]] = None


class ProductAvailabilityUpdate(BaseModel):
    is_available: bool


class ProductOut(ProductBase):
    model_config = ConfigDict(from_attributes=True)

    id: int
    slug: str
    category: Optional[CategoryOut] = None
    created_at: datetime
    updated_at: datetime

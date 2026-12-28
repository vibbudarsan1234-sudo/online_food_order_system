from decimal import Decimal
from sqlalchemy import Boolean, Integer, Numeric, String
from sqlalchemy.orm import Mapped, mapped_column

from app.database import Base
from app.models.base import TimestampMixin


class RestaurantSettings(TimestampMixin, Base):
    __tablename__ = "restaurant_settings"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, default=1)
    restaurant_name: Mapped[str] = mapped_column(
        String(140),
        default="Hearth & Spice Kitchen",
        nullable=False,
    )
    delivery_fee: Mapped[Decimal] = mapped_column(
        Numeric(10, 2),
        default=Decimal("4.50"),
        nullable=False,
    )
    free_delivery_threshold: Mapped[Decimal] = mapped_column(
        Numeric(10, 2),
        default=Decimal("40.00"),
        nullable=False,
    )
    tax_rate: Mapped[Decimal] = mapped_column(
        Numeric(5, 2),
        default=Decimal("8.00"),
        nullable=False,
    )
    is_accepting_orders: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    estimated_delivery_minutes: Mapped[int] = mapped_column(Integer, default=35, nullable=False)

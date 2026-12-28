from dataclasses import dataclass
from decimal import Decimal, ROUND_HALF_UP
from typing import Dict, List, Optional

from fastapi import HTTPException, status
from sqlalchemy.orm import Session, joinedload

from app.models.menu import Product
from app.models.settings import RestaurantSettings
from app.schemas.order import OrderItemInput

TWO_PLACES = Decimal("0.01")


def round_money(value: Decimal) -> Decimal:
    return value.quantize(TWO_PLACES, rounding=ROUND_HALF_UP)


def get_or_create_settings(db: Session) -> RestaurantSettings:
    settings_row = db.query(RestaurantSettings).filter(RestaurantSettings.id == 1).first()
    if settings_row is None:
        settings_row = RestaurantSettings(
            id=1,
            restaurant_name="Hearth & Spice Kitchen",
            delivery_fee=Decimal("4.50"),
            free_delivery_threshold=Decimal("40.00"),
            tax_rate=Decimal("8.00"),
            is_accepting_orders=True,
            estimated_delivery_minutes=35,
        )
        db.add(settings_row)
        db.commit()
        db.refresh(settings_row)
    return settings_row


@dataclass
class PricedItem:
    product: Product
    quantity: int
    unit_price: Decimal
    line_total: Decimal
    is_available: bool
    customizations: Optional[Dict[str, str]]
    special_instructions: Optional[str]


@dataclass
class PricingSummary:
    items: List[PricedItem]
    subtotal: Decimal
    delivery_fee: Decimal
    free_delivery_threshold: Decimal
    tax_rate: Decimal
    tax_amount: Decimal
    total_amount: Decimal
    unavailable_product_ids: List[int]


def _resolve_customization_delta(
    product: Product,
    selected: Optional[Dict[str, str]],
) -> tuple[Decimal, Optional[Dict[str, str]]]:
    if not product.customization_options:
        return Decimal("0.00"), (selected or None)

    delta = Decimal("0.00")
    normalized: Dict[str, str] = {}
    selected_map = selected or {}

    groups_by_name = {group["name"]: group for group in product.customization_options}

    for group in product.customization_options:
        group_name = group["name"]
        chosen_label = selected_map.get(group_name)
        if group.get("required") and not chosen_label:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Please select '{group_name}' for {product.name}.",
            )
        if chosen_label:
            choices = {c["label"]: Decimal(str(c.get("price_delta", 0))) for c in group.get("choices", [])}
            if chosen_label not in choices:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail=f"Invalid option '{chosen_label}' for '{group_name}' on {product.name}.",
                )
            delta += choices[chosen_label]
            normalized[group_name] = chosen_label

    for key, val in selected_map.items():
        if key not in groups_by_name and val:
            normalized[key] = str(val)[:80]

    return delta, (normalized or None)


def calculate_order_pricing(
    db: Session,
    item_inputs: List[OrderItemInput],
) -> PricingSummary:
    product_ids = list({item.product_id for item in item_inputs})
    products = (
        db.query(Product)
        .options(joinedload(Product.category))
        .filter(Product.id.in_(product_ids))
        .all()
    )
    products_by_id = {p.id: p for p in products}

    priced_items: List[PricedItem] = []
    unavailable_ids: List[int] = []
    subtotal = Decimal("0.00")

    for item in item_inputs:
        product = products_by_id.get(item.product_id)
        if product is None:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Menu item with id {item.product_id} was not found.",
            )

        category_active = product.category.is_active if product.category else True
        item_available = bool(product.is_available and category_active)
        if not item_available and product.id not in unavailable_ids:
            unavailable_ids.append(product.id)

        delta, normalized_customizations = _resolve_customization_delta(
            product, item.customizations
        )
        unit_price = round_money(Decimal(str(product.price)) + delta)
        line_total = round_money(unit_price * item.quantity)
        subtotal += line_total

        priced_items.append(
            PricedItem(
                product=product,
                quantity=item.quantity,
                unit_price=unit_price,
                line_total=line_total,
                is_available=item_available,
                customizations=normalized_customizations,
                special_instructions=(item.special_instructions or "").strip() or None,
            )
        )

    settings_row = get_or_create_settings(db)
    subtotal = round_money(subtotal)
    threshold = Decimal(str(settings_row.free_delivery_threshold))
    base_delivery_fee = Decimal(str(settings_row.delivery_fee))
    delivery_fee = Decimal("0.00") if subtotal >= threshold else round_money(base_delivery_fee)

    tax_rate = Decimal(str(settings_row.tax_rate))
    tax_amount = round_money((subtotal * tax_rate) / Decimal("100"))
    total_amount = round_money(subtotal + delivery_fee + tax_amount)

    return PricingSummary(
        items=priced_items,
        subtotal=subtotal,
        delivery_fee=delivery_fee,
        free_delivery_threshold=round_money(threshold),
        tax_rate=tax_rate,
        tax_amount=tax_amount,
        total_amount=total_amount,
        unavailable_product_ids=unavailable_ids,
    )

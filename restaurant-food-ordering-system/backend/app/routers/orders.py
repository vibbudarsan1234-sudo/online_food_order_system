from datetime import datetime, timezone
from typing import List
import uuid

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session, joinedload

from app.core.dependencies import require_customer
from app.database import get_db
from app.models.order import Order, OrderItem
from app.models.user import Address, User
from app.schemas.order import (
    OrderCreate,
    OrderOut,
    OrderPreviewItem,
    OrderPreviewRequest,
    OrderPreviewResponse,
)
from app.services.pricing import calculate_order_pricing, get_or_create_settings

router = APIRouter(prefix="/orders", tags=["Orders"])


def _generate_order_number() -> str:
    date_part = datetime.now(timezone.utc).strftime("%Y%m%d")
    suffix = uuid.uuid4().hex[:6].upper()
    return f"ORD-{date_part}-{suffix}"


@router.post("/preview", response_model=OrderPreviewResponse)
def preview_order_totals(
    payload: OrderPreviewRequest,
    db: Session = Depends(get_db),
):
    summary = calculate_order_pricing(db, payload.items)
    return OrderPreviewResponse(
        items=[
            OrderPreviewItem(
                product_id=item.product.id,
                product_name=item.product.name,
                unit_price=item.unit_price,
                quantity=item.quantity,
                line_total=item.line_total,
                is_available=item.is_available,
                customizations=item.customizations,
                special_instructions=item.special_instructions,
            )
            for item in summary.items
        ],
        subtotal=summary.subtotal,
        delivery_fee=summary.delivery_fee,
        free_delivery_threshold=summary.free_delivery_threshold,
        tax_rate=summary.tax_rate,
        tax_amount=summary.tax_amount,
        total_amount=summary.total_amount,
        unavailable_product_ids=summary.unavailable_product_ids,
    )


@router.post("", response_model=OrderOut, status_code=status.HTTP_201_CREATED)
def place_order(
    payload: OrderCreate,
    current_user: User = Depends(require_customer),
    db: Session = Depends(get_db),
):
    # Prevent duplicate submissions using idempotency key per user
    existing_order = (
        db.query(Order)
        .options(joinedload(Order.items))
        .filter(
            Order.user_id == current_user.id,
            Order.idempotency_key == payload.idempotency_key,
        )
        .first()
    )
    if existing_order is not None:
        return existing_order

    settings_row = get_or_create_settings(db)
    if not settings_row.is_accepting_orders:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="The restaurant is temporarily not accepting online orders.",
        )

    pricing = calculate_order_pricing(db, payload.items)
    if pricing.unavailable_product_ids:
        unavailable_names = [
            item.product.name
            for item in pricing.items
            if item.product.id in pricing.unavailable_product_ids
        ]
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=(
                "Some items in your cart are currently unavailable: "
                + ", ".join(unavailable_names)
                + ". Please remove them before placing your order."
            ),
        )

    address_id = payload.address_id
    address_snapshot: dict
    if address_id is not None:
        saved_addr = (
            db.query(Address)
            .filter(Address.id == address_id, Address.user_id == current_user.id)
            .first()
        )
        if saved_addr is None:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Selected delivery address was not found.",
            )
        address_snapshot = {
            "label": saved_addr.label,
            "recipient_name": saved_addr.recipient_name,
            "phone": saved_addr.phone,
            "street_address": saved_addr.street_address,
            "apartment": saved_addr.apartment,
            "city": saved_addr.city,
            "state": saved_addr.state,
            "postal_code": saved_addr.postal_code,
            "delivery_instructions": saved_addr.delivery_instructions,
        }
    elif payload.delivery_address is not None:
        addr_data = payload.delivery_address
        address_snapshot = addr_data.model_dump()
        if payload.save_address:
            has_existing = (
                db.query(Address.id).filter(Address.user_id == current_user.id).first() is not None
            )
            new_addr = Address(
                user_id=current_user.id,
                **addr_data.model_dump(),
                is_default=not has_existing,
            )
            db.add(new_addr)
            db.flush()
            address_id = new_addr.id
    else:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Please provide a complete delivery address.",
        )

    payment_status = "paid_test" if payload.payment_method == "test_card" else "pending"
    payment_ref = (
        payload.payment_reference or f"TEST-{uuid.uuid4().hex[:10].upper()}"
        if payload.payment_method == "test_card"
        else None
    )

    try:
        order = Order(
            order_number=_generate_order_number(),
            user_id=current_user.id,
            address_id=address_id,
            idempotency_key=payload.idempotency_key,
            status="Pending",
            payment_method=payload.payment_method,
            payment_status=payment_status,
            payment_reference=payment_ref,
            customer_name=payload.customer_name.strip(),
            customer_email=str(payload.customer_email).strip().lower(),
            customer_phone=payload.customer_phone.strip(),
            delivery_address_snapshot=address_snapshot,
            delivery_notes=(payload.delivery_notes or "").strip() or None,
            subtotal=pricing.subtotal,
            delivery_fee=pricing.delivery_fee,
            tax_rate=pricing.tax_rate,
            tax_amount=pricing.tax_amount,
            total_amount=pricing.total_amount,
        )
        db.add(order)
        db.flush()

        for priced_item in pricing.items:
            order_item = OrderItem(
                order_id=order.id,
                product_id=priced_item.product.id,
                product_name=priced_item.product.name,
                product_image_url=priced_item.product.image_url,
                is_veg=priced_item.product.is_veg,
                unit_price=priced_item.unit_price,
                quantity=priced_item.quantity,
                line_total=priced_item.line_total,
                customizations=priced_item.customizations,
                special_instructions=priced_item.special_instructions,
            )
            db.add(order_item)

        db.commit()
    except IntegrityError:
        db.rollback()
        existing_order = (
            db.query(Order)
            .options(joinedload(Order.items))
            .filter(
                Order.user_id == current_user.id,
                Order.idempotency_key == payload.idempotency_key,
            )
            .first()
        )
        if existing_order is not None:
            return existing_order
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Could not complete order creation. Please try again.",
        )

    return (
        db.query(Order)
        .options(joinedload(Order.items))
        .filter(Order.id == order.id)
        .first()
    )


@router.get("/my", response_model=List[OrderOut])
def list_my_orders(
    current_user: User = Depends(require_customer),
    db: Session = Depends(get_db),
):
    return (
        db.query(Order)
        .options(joinedload(Order.items))
        .filter(Order.user_id == current_user.id)
        .order_by(Order.created_at.desc())
        .all()
    )


@router.get("/{order_id_or_number}", response_model=OrderOut)
def get_my_order(
    order_id_or_number: str,
    current_user: User = Depends(require_customer),
    db: Session = Depends(get_db),
):
    query = db.query(Order).options(joinedload(Order.items))
    if order_id_or_number.isdigit():
        order = query.filter(Order.id == int(order_id_or_number)).first()
    else:
        order = query.filter(Order.order_number == order_id_or_number.strip().upper()).first()

    if order is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Order not found.",
        )
    if order.user_id != current_user.id and current_user.role != "admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You do not have permission to view this order.",
        )
    return order

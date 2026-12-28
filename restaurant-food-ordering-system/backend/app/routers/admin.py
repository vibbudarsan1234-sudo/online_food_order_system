from decimal import Decimal
from pathlib import Path
import re
from typing import List, Optional
import uuid

from fastapi import APIRouter, Depends, File, HTTPException, Query, UploadFile, status
from sqlalchemy import func
from sqlalchemy.orm import Session, joinedload

from app.config import get_settings
from app.core.dependencies import require_admin
from app.database import get_db
from app.models.menu import Category, Product
from app.models.order import Order
from app.models.user import User
from app.schemas.menu import (
    CategoryCreate,
    CategoryOut,
    CategoryUpdate,
    ProductAvailabilityUpdate,
    ProductCreate,
    ProductOut,
    ProductUpdate,
)
from app.schemas.order import AdminStatsOut, OrderOut, OrderStatusUpdate
from app.schemas.settings import RestaurantSettingsOut, RestaurantSettingsUpdate
from app.services.pricing import get_or_create_settings

router = APIRouter(prefix="/admin", tags=["Admin Dashboard"])
settings = get_settings()

ALLOWED_IMAGE_TYPES = {
    "image/jpeg": ".jpg",
    "image/jpg": ".jpg",
    "image/png": ".png",
    "image/webp": ".webp",
}


def _slugify(value: str) -> str:
    slug = re.sub(r"[^a-z0-9]+", "-", value.strip().lower()).strip("-")
    return slug or f"item-{uuid.uuid4().hex[:6]}"


def _unique_category_slug(db: Session, name: str, exclude_id: Optional[int] = None) -> str:
    base = _slugify(name)
    candidate = base
    counter = 2
    while True:
        query = db.query(Category).filter(Category.slug == candidate)
        if exclude_id is not None:
            query = query.filter(Category.id != exclude_id)
        if query.first() is None:
            return candidate
        candidate = f"{base}-{counter}"
        counter += 1


def _unique_product_slug(db: Session, name: str, exclude_id: Optional[int] = None) -> str:
    base = _slugify(name)
    candidate = base
    counter = 2
    while True:
        query = db.query(Product).filter(Product.slug == candidate)
        if exclude_id is not None:
            query = query.filter(Product.id != exclude_id)
        if query.first() is None:
            return candidate
        candidate = f"{base}-{counter}"
        counter += 1


@router.get("/stats", response_model=AdminStatsOut)
def get_admin_stats(
    _admin: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    total_orders = db.query(func.count(Order.id)).scalar() or 0
    active_orders = (
        db.query(func.count(Order.id))
        .filter(Order.status.notin_(["Delivered", "Cancelled"]))
        .scalar()
        or 0
    )
    delivered_orders = (
        db.query(func.count(Order.id)).filter(Order.status == "Delivered").scalar() or 0
    )
    revenue_raw = (
        db.query(func.coalesce(func.sum(Order.total_amount), 0))
        .filter(Order.status != "Cancelled")
        .scalar()
    )
    total_customers = (
        db.query(func.count(User.id)).filter(User.role == "customer").scalar() or 0
    )
    total_products = db.query(func.count(Product.id)).scalar() or 0

    recent_orders = (
        db.query(Order)
        .options(joinedload(Order.items))
        .order_by(Order.created_at.desc())
        .limit(10)
        .all()
    )

    return AdminStatsOut(
        total_orders=int(total_orders),
        active_orders=int(active_orders),
        delivered_orders=int(delivered_orders),
        total_revenue=Decimal(str(revenue_raw or 0)),
        total_customers=int(total_customers),
        total_products=int(total_products),
        recent_orders=recent_orders,
    )


@router.post("/upload-image")
async def upload_food_image(
    file: UploadFile = File(...),
    _admin: User = Depends(require_admin),
):
    if file.content_type not in ALLOWED_IMAGE_TYPES:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Only JPEG, PNG, and WebP images are supported.",
        )

    max_bytes = settings.MAX_UPLOAD_SIZE_MB * 1024 * 1024
    contents = await file.read()
    if len(contents) > max_bytes:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Image file size must not exceed {settings.MAX_UPLOAD_SIZE_MB} MB.",
        )

    upload_dir = Path(settings.UPLOAD_DIR)
    upload_dir.mkdir(parents=True, exist_ok=True)
    ext = ALLOWED_IMAGE_TYPES[file.content_type]
    filename = f"{uuid.uuid4().hex}{ext}"
    destination = upload_dir / filename
    destination.write_bytes(contents)

    return {"image_url": f"/uploads/{filename}"}


# --- Categories CRUD ---

@router.get("/categories", response_model=List[CategoryOut])
def admin_list_categories(
    _admin: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    return db.query(Category).order_by(Category.display_order.asc(), Category.name.asc()).all()


@router.post("/categories", response_model=CategoryOut, status_code=status.HTTP_201_CREATED)
def admin_create_category(
    payload: CategoryCreate,
    _admin: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    existing = db.query(Category).filter(func.lower(Category.name) == payload.name.strip().lower()).first()
    if existing is not None:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="A category with this name already exists.",
        )

    category = Category(
        name=payload.name.strip(),
        slug=_unique_category_slug(db, payload.name),
        description=payload.description.strip() if payload.description else None,
        display_order=payload.display_order,
        is_active=payload.is_active,
    )
    db.add(category)
    db.commit()
    db.refresh(category)
    return category


@router.put("/categories/{category_id}", response_model=CategoryOut)
def admin_update_category(
    category_id: int,
    payload: CategoryUpdate,
    _admin: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    category = db.query(Category).filter(Category.id == category_id).first()
    if category is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Category not found.")

    updates = payload.model_dump(exclude_unset=True)
    if "name" in updates:
        new_name = updates["name"].strip()
        dup = (
            db.query(Category)
            .filter(func.lower(Category.name) == new_name.lower(), Category.id != category_id)
            .first()
        )
        if dup is not None:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="Another category with this name already exists.",
            )
        category.name = new_name
        category.slug = _unique_category_slug(db, new_name, exclude_id=category_id)
    if "description" in updates:
        category.description = updates["description"].strip() if updates["description"] else None
    if "display_order" in updates:
        category.display_order = updates["display_order"]
    if "is_active" in updates:
        category.is_active = updates["is_active"]

    db.commit()
    db.refresh(category)
    return category


@router.delete("/categories/{category_id}", status_code=status.HTTP_204_NO_CONTENT)
def admin_delete_category(
    category_id: int,
    _admin: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    category = db.query(Category).filter(Category.id == category_id).first()
    if category is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Category not found.")

    has_products = db.query(Product.id).filter(Product.category_id == category_id).first() is not None
    if has_products:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Cannot delete a category that still contains products. Move or delete its products first.",
        )
    db.delete(category)
    db.commit()


# --- Products CRUD ---

@router.get("/products", response_model=List[ProductOut])
def admin_list_products(
    _admin: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    return (
        db.query(Product)
        .options(joinedload(Product.category))
        .order_by(Product.created_at.desc())
        .all()
    )


@router.post("/products", response_model=ProductOut, status_code=status.HTTP_201_CREATED)
def admin_create_product(
    payload: ProductCreate,
    _admin: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    category = db.query(Category).filter(Category.id == payload.category_id).first()
    if category is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Category not found.")

    product = Product(
        category_id=payload.category_id,
        name=payload.name.strip(),
        slug=_unique_product_slug(db, payload.name),
        description=payload.description.strip(),
        price=payload.price,
        image_url=payload.image_url.strip(),
        is_veg=payload.is_veg,
        is_available=payload.is_available,
        is_featured=payload.is_featured,
        prep_time_minutes=payload.prep_time_minutes,
        calories=payload.calories,
        customization_options=(
            [g.model_dump(mode="json") for g in payload.customization_options]
            if payload.customization_options is not None
            else None
        ),
    )
    db.add(product)
    db.commit()
    return (
        db.query(Product)
        .options(joinedload(Product.category))
        .filter(Product.id == product.id)
        .first()
    )


@router.put("/products/{product_id}", response_model=ProductOut)
def admin_update_product(
    product_id: int,
    payload: ProductUpdate,
    _admin: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    product = db.query(Product).filter(Product.id == product_id).first()
    if product is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Product not found.")

    updates = payload.model_dump(exclude_unset=True)
    if "category_id" in updates:
        cat = db.query(Category).filter(Category.id == updates["category_id"]).first()
        if cat is None:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Category not found.")
    if "name" in updates:
        updates["name"] = updates["name"].strip()
        product.slug = _unique_product_slug(db, updates["name"], exclude_id=product_id)
    if "description" in updates:
        updates["description"] = updates["description"].strip()
    if "image_url" in updates:
        updates["image_url"] = updates["image_url"].strip()
    if "customization_options" in updates and payload.customization_options is not None:
        updates["customization_options"] = [
            g.model_dump(mode="json") for g in payload.customization_options
        ]

    for key, value in updates.items():
        setattr(product, key, value)

    db.commit()
    return (
        db.query(Product)
        .options(joinedload(Product.category))
        .filter(Product.id == product.id)
        .first()
    )


@router.patch("/products/{product_id}/availability", response_model=ProductOut)
def admin_toggle_product_availability(
    product_id: int,
    payload: ProductAvailabilityUpdate,
    _admin: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    product = db.query(Product).filter(Product.id == product_id).first()
    if product is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Product not found.")
    product.is_available = payload.is_available
    db.commit()
    return (
        db.query(Product)
        .options(joinedload(Product.category))
        .filter(Product.id == product.id)
        .first()
    )


@router.delete("/products/{product_id}", status_code=status.HTTP_204_NO_CONTENT)
def admin_delete_product(
    product_id: int,
    _admin: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    product = db.query(Product).filter(Product.id == product_id).first()
    if product is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Product not found.")
    db.delete(product)
    db.commit()


# --- Orders Management ---

@router.get("/orders", response_model=List[OrderOut])
def admin_list_orders(
    status_filter: Optional[str] = Query(default=None, alias="status"),
    _admin: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    query = db.query(Order).options(joinedload(Order.items))
    if status_filter and status_filter != "All":
        query = query.filter(Order.status == status_filter)
    return query.order_by(Order.created_at.desc()).all()


@router.patch("/orders/{order_id}/status", response_model=OrderOut)
def admin_update_order_status(
    order_id: int,
    payload: OrderStatusUpdate,
    _admin: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    order = db.query(Order).options(joinedload(Order.items)).filter(Order.id == order_id).first()
    if order is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Order not found.")

    order.status = payload.status
    db.commit()
    db.refresh(order)
    return order


# --- Settings Management ---

@router.get("/settings", response_model=RestaurantSettingsOut)
def admin_get_settings(
    _admin: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    return get_or_create_settings(db)


@router.put("/settings", response_model=RestaurantSettingsOut)
def admin_update_settings(
    payload: RestaurantSettingsUpdate,
    _admin: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    settings_row = get_or_create_settings(db)
    updates = payload.model_dump(exclude_unset=True)
    for key, value in updates.items():
        setattr(settings_row, key, value)
    db.commit()
    db.refresh(settings_row)
    return settings_row

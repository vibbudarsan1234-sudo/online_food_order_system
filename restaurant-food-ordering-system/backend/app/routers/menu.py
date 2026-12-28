from typing import List, Optional

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import or_
from sqlalchemy.orm import Session, joinedload

from app.database import get_db
from app.models.menu import Category, Product
from app.schemas.menu import CategoryOut, ProductOut
from app.schemas.settings import RestaurantSettingsOut
from app.services.pricing import get_or_create_settings

router = APIRouter(tags=["Menu & Restaurant"])


@router.get("/categories", response_model=List[CategoryOut])
def list_categories(
    include_inactive: bool = False,
    db: Session = Depends(get_db),
):
    query = db.query(Category)
    if not include_inactive:
        query = query.filter(Category.is_active.is_(True))
    return query.order_by(Category.display_order.asc(), Category.name.asc()).all()


@router.get("/products", response_model=List[ProductOut])
def list_products(
    category: Optional[str] = Query(default=None, description="Category slug or ID"),
    search: Optional[str] = Query(default=None, max_length=100),
    available_only: bool = Query(default=False),
    veg_only: Optional[bool] = Query(default=None),
    featured_only: bool = Query(default=False),
    db: Session = Depends(get_db),
):
    query = (
        db.query(Product)
        .join(Category, Product.category_id == Category.id)
        .options(joinedload(Product.category))
        .filter(Category.is_active.is_(True))
    )

    if category:
        if category.isdigit():
            query = query.filter(Product.category_id == int(category))
        else:
            query = query.filter(Category.slug == category.strip().lower())

    if search:
        term = f"%{search.strip()}%"
        query = query.filter(
            or_(
                Product.name.ilike(term),
                Product.description.ilike(term),
            )
        )

    if available_only:
        query = query.filter(Product.is_available.is_(True))

    if veg_only is True:
        query = query.filter(Product.is_veg.is_(True))
    elif veg_only is False:
        query = query.filter(Product.is_veg.is_(False))

    if featured_only:
        query = query.filter(Product.is_featured.is_(True))

    return query.order_by(Category.display_order.asc(), Product.is_featured.desc(), Product.name.asc()).all()


@router.get("/products/{product_id_or_slug}", response_model=ProductOut)
def get_product(product_id_or_slug: str, db: Session = Depends(get_db)):
    query = db.query(Product).options(joinedload(Product.category))
    if product_id_or_slug.isdigit():
        product = query.filter(Product.id == int(product_id_or_slug)).first()
    else:
        product = query.filter(Product.slug == product_id_or_slug.strip().lower()).first()

    if product is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Menu item not found.",
        )
    return product


@router.get("/settings", response_model=RestaurantSettingsOut)
def get_public_settings(db: Session = Depends(get_db)):
    return get_or_create_settings(db)

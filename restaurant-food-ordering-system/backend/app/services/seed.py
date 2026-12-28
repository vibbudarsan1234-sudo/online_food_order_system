from decimal import Decimal
import re
from sqlalchemy.orm import Session

from app.config import get_settings
from app.core.security import hash_password
from app.models.menu import Category, Product
from app.models.order import Order, OrderItem
from app.models.settings import RestaurantSettings
from app.models.user import Address, User

settings = get_settings()


def _slugify(value: str) -> str:
    return re.sub(r"[^a-z0-9]+", "-", value.strip().lower()).strip("-")


CATEGORIES_DATA = [
    {
        "name": "Starters",
        "description": "Tandoor-charred small plates, crisp appetizers, and house chutneys.",
        "display_order": 1,
    },
    {
        "name": "Main Course",
        "description": "Slow-simmered curries, hearth-baked breads, and hearty plates.",
        "display_order": 2,
    },
    {
        "name": "Biryanis",
        "description": "Aged basmati rice steamed in sealed pots with whole spices and saffron.",
        "display_order": 3,
    },
    {
        "name": "Pizza",
        "description": "48-hour fermented sourdough pies baked in our stone deck oven.",
        "display_order": 4,
    },
    {
        "name": "Burgers",
        "description": "Seared double patties and artisanal vegetarian burgers on toasted brioche.",
        "display_order": 5,
    },
    {
        "name": "Desserts",
        "description": "Handcrafted tarts, warm pastries, and classic milk sweets.",
        "display_order": 6,
    },
    {
        "name": "Beverages",
        "description": "Fresh fruit lassis, botanical coolers, and cold-brewed infusions.",
        "display_order": 7,
    },
]

PRODUCTS_DATA = [
    {
        "category": "Starters",
        "name": "Charred Paneer Tikka",
        "description": "Cubes of house-pressed cottage cheese marinated in hung yogurt, roasted cumin, and Kashmiri chili, skewered with bell peppers and served with mint-cilantro chutney.",
        "price": Decimal("11.50"),
        "image_url": "/images/main-butter-chicken.jpg",
        "is_veg": True,
        "is_available": True,
        "is_featured": False,
        "prep_time_minutes": 18,
        "calories": 380,
        "customization_options": [
            {
                "name": "Spice Level",
                "required": False,
                "choices": [
                    {"label": "Mild", "price_delta": 0},
                    {"label": "Medium", "price_delta": 0},
                    {"label": "Chef Spicy", "price_delta": 0},
                ],
            },
            {
                "name": "Extra Chutney",
                "required": False,
                "choices": [
                    {"label": "Standard", "price_delta": 0},
                    {"label": "Extra Mint & Tamarind", "price_delta": 1.25},
                ],
            },
        ],
    },
    {
        "category": "Starters",
        "name": "Tandoori Chicken Skewers",
        "description": "Boneless chicken thighs marinated overnight in smoked paprika, ginger-garlic paste, and fenugreek leaves, flame-seared over charcoal.",
        "price": Decimal("13.00"),
        "image_url": "/images/hero-spread.jpg",
        "is_veg": False,
        "is_available": True,
        "is_featured": False,
        "prep_time_minutes": 20,
        "calories": 420,
        "customization_options": [
            {
                "name": "Spice Level",
                "required": False,
                "choices": [
                    {"label": "Mild", "price_delta": 0},
                    {"label": "Medium", "price_delta": 0},
                    {"label": "Fiery", "price_delta": 0},
                ],
            }
        ],
    },
    {
        "category": "Main Course",
        "name": "Slow-Simmered Butter Chicken & Garlic Naan",
        "description": "Tandoor-roasted chicken simmered in a velvety heirloom tomato, cultured butter, and toasted fenugreek gravy, paired with blistered garlic naan.",
        "price": Decimal("18.50"),
        "image_url": "/images/main-butter-chicken.jpg",
        "is_veg": False,
        "is_available": True,
        "is_featured": True,
        "prep_time_minutes": 25,
        "calories": 760,
        "customization_options": [
            {
                "name": "Spice Level",
                "required": False,
                "choices": [
                    {"label": "Mild & Creamy", "price_delta": 0},
                    {"label": "Medium Spiced", "price_delta": 0},
                    {"label": "Hot", "price_delta": 0},
                ],
            },
            {
                "name": "Bread Pairing",
                "required": False,
                "choices": [
                    {"label": "Garlic Naan (Included)", "price_delta": 0},
                    {"label": "Extra Garlic Naan", "price_delta": 2.75},
                    {"label": "Jeera Basmati Rice", "price_delta": 1.50},
                ],
            },
        ],
    },
    {
        "category": "Main Course",
        "name": "24-Hour Dal Makhani & Jeera Rice",
        "description": "Whole black urad lentils simmered overnight over low embers with vine-ripened tomatoes, ginger juliennes, and finished with cultured cream alongside cumin-scented rice.",
        "price": Decimal("15.50"),
        "image_url": "/images/main-butter-chicken.jpg",
        "is_veg": True,
        "is_available": True,
        "is_featured": False,
        "prep_time_minutes": 20,
        "calories": 640,
        "customization_options": [
            {
                "name": "Add Bread",
                "required": False,
                "choices": [
                    {"label": "Rice Only", "price_delta": 0},
                    {"label": "Add Butter Naan", "price_delta": 2.50},
                ],
            }
        ],
    },
    {
        "category": "Biryanis",
        "name": "Hyderabadi Saffron Chicken Dum Biryani",
        "description": "Long-grain aged basmati layered with bone-in spiced chicken, caramelized shallots, saffron milk, fresh mint, and roasted cashews, served with chilled cucumber raita.",
        "price": Decimal("17.50"),
        "image_url": "/images/biryani-royal.jpg",
        "is_veg": False,
        "is_available": True,
        "is_featured": True,
        "prep_time_minutes": 28,
        "calories": 820,
        "customization_options": [
            {
                "name": "Spice Level",
                "required": False,
                "choices": [
                    {"label": "Traditional Medium", "price_delta": 0},
                    {"label": "Mild", "price_delta": 0},
                    {"label": "Extra Spicy", "price_delta": 0},
                ],
            },
            {
                "name": "Accompaniment",
                "required": False,
                "choices": [
                    {"label": "Cucumber Raita (Included)", "price_delta": 0},
                    {"label": "Raita + Mirchi Ka Salan", "price_delta": 1.75},
                ],
            },
        ],
    },
    {
        "category": "Biryanis",
        "name": "Subz Zafrani Vegetable Biryani",
        "description": "Seasonal root vegetables, paneer cubes, and green peas slow-steamed with saffron-infused basmati rice, toasted almonds, and whole garam masala.",
        "price": Decimal("15.00"),
        "image_url": "/images/biryani-royal.jpg",
        "is_veg": True,
        "is_available": True,
        "is_featured": False,
        "prep_time_minutes": 25,
        "calories": 670,
        "customization_options": [
            {
                "name": "Spice Level",
                "required": False,
                "choices": [
                    {"label": "Mild", "price_delta": 0},
                    {"label": "Medium", "price_delta": 0},
                    {"label": "Spicy", "price_delta": 0},
                ],
            }
        ],
    },
    {
        "category": "Pizza",
        "name": "Wood-Fired Margherita Classica",
        "description": "48-hour cold-fermented sourdough base topped with crushed San Marzano tomatoes, fresh fior di latte mozzarella, cold-pressed olive oil, and sweet basil leaves.",
        "price": Decimal("15.50"),
        "image_url": "/images/pizza-margherita.jpg",
        "is_veg": True,
        "is_available": True,
        "is_featured": True,
        "prep_time_minutes": 18,
        "calories": 740,
        "customization_options": [
            {
                "name": "Size",
                "required": False,
                "choices": [
                    {"label": "11-inch Personal", "price_delta": 0},
                    {"label": "14-inch Sharing", "price_delta": 4.50},
                ],
            },
            {
                "name": "Toppings",
                "required": False,
                "choices": [
                    {"label": "Classic", "price_delta": 0},
                    {"label": "Extra Buffalo Mozzarella", "price_delta": 2.50},
                    {"label": "Roasted Garlic & Chili Oil", "price_delta": 1.25},
                ],
            },
        ],
    },
    {
        "category": "Pizza",
        "name": "Smoked Pepperoni & Hot Honey Pizza",
        "description": "Crisp cupped beef pepperoni over aged provolone, charred sourdough crust, and finished out of the oven with wildflower chili-infused honey.",
        "price": Decimal("18.00"),
        "image_url": "/images/pizza-margherita.jpg",
        "is_veg": False,
        "is_available": True,
        "is_featured": False,
        "prep_time_minutes": 20,
        "calories": 910,
        "customization_options": [
            {
                "name": "Size",
                "required": False,
                "choices": [
                    {"label": "11-inch Personal", "price_delta": 0},
                    {"label": "14-inch Sharing", "price_delta": 4.50},
                ],
            }
        ],
    },
    {
        "category": "Burgers",
        "name": "Double Aged-Cheddar Smash Burger",
        "description": "Two lacy-edged dry-aged beef patties seared on a cast-iron griddle with melted sharp cheddar, caramelized onions, crisp leaf lettuce, house pickles, and brioche bun with rosemary fries.",
        "price": Decimal("16.50"),
        "image_url": "/images/burger-smash.jpg",
        "is_veg": False,
        "is_available": True,
        "is_featured": True,
        "prep_time_minutes": 18,
        "calories": 890,
        "customization_options": [
            {
                "name": "Side",
                "required": False,
                "choices": [
                    {"label": "Rosemary Sea-Salt Fries", "price_delta": 0},
                    {"label": "Truffle Parmesan Fries", "price_delta": 2.25},
                    {"label": "Mixed Herb Salad", "price_delta": 0},
                ],
            },
            {
                "name": "Add-ons",
                "required": False,
                "choices": [
                    {"label": "Standard", "price_delta": 0},
                    {"label": "Extra Cheddar & Caramelized Onion", "price_delta": 2.00},
                ],
            },
        ],
    },
    {
        "category": "Burgers",
        "name": "Crispy Herb Halloumi & Portobello Burger",
        "description": "Golden seared Cypriot halloumi and roasted portobello mushroom cap layered with charred pepper relish, arugula, and garlic aioli on a toasted potato brioche bun.",
        "price": Decimal("14.50"),
        "image_url": "/images/burger-smash.jpg",
        "is_veg": True,
        "is_available": True,
        "is_featured": False,
        "prep_time_minutes": 18,
        "calories": 720,
        "customization_options": [
            {
                "name": "Side",
                "required": False,
                "choices": [
                    {"label": "Rosemary Sea-Salt Fries", "price_delta": 0},
                    {"label": "Mixed Herb Salad", "price_delta": 0},
                ],
            }
        ],
    },
    {
        "category": "Desserts",
        "name": "Warm Dark Chocolate Ganache Tart",
        "description": "70% single-origin dark chocolate ganache baked in a crisp cocoa shortcrust shell, dusted with Dutch cocoa and served with vanilla bean cream.",
        "price": Decimal("9.50"),
        "image_url": "/images/hero-spread.jpg",
        "is_veg": True,
        "is_available": True,
        "is_featured": True,
        "prep_time_minutes": 12,
        "calories": 490,
        "customization_options": [
            {
                "name": "Finish",
                "required": False,
                "choices": [
                    {"label": "Vanilla Bean Cream", "price_delta": 0},
                    {"label": "Extra Scoop Gelato", "price_delta": 2.50},
                ],
            }
        ],
    },
    {
        "category": "Desserts",
        "name": "Cardamom & Saffron Rasmalai",
        "description": "Delicate poached milk-curd medallions steeped in chilled saffron and green cardamom reduced milk, garnished with crushed pistachios.",
        "price": Decimal("8.50"),
        "image_url": "/images/biryani-royal.jpg",
        "is_veg": True,
        "is_available": False,
        "is_featured": False,
        "prep_time_minutes": 10,
        "calories": 340,
        "customization_options": None,
    },
    {
        "category": "Beverages",
        "name": "Alphonso Mango & Saffron Lassi",
        "description": "Cultured probiotic yogurt blended smoothly with Alphonso mango pulp, a pinch of green cardamom, and steeped Kashmiri saffron threads.",
        "price": Decimal("6.00"),
        "image_url": "/images/beverage-cooler.jpg",
        "is_veg": True,
        "is_available": True,
        "is_featured": True,
        "prep_time_minutes": 6,
        "calories": 240,
        "customization_options": [
            {
                "name": "Sweetness",
                "required": False,
                "choices": [
                    {"label": "Classic", "price_delta": 0},
                    {"label": "Lightly Sweetened", "price_delta": 0},
                ],
            }
        ],
    },
    {
        "category": "Beverages",
        "name": "Sparkling Hibiscus & Fresh Mint Cooler",
        "description": "Cold-steeped dried hibiscus petals shaken with fresh lime juice, muddled garden mint, cane syrup, and topped with crisp sparkling mineral water.",
        "price": Decimal("5.50"),
        "image_url": "/images/beverage-cooler.jpg",
        "is_veg": True,
        "is_available": True,
        "is_featured": False,
        "prep_time_minutes": 5,
        "calories": 110,
        "customization_options": [
            {
                "name": "Ice Preference",
                "required": False,
                "choices": [
                    {"label": "Regular Ice", "price_delta": 0},
                    {"label": "Light Ice", "price_delta": 0},
                ],
            }
        ],
    },
]


def seed_initial_data(db: Session) -> None:
    # 1. Restaurant Settings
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
        db.flush()

    # 2. Admin User
    admin_email = settings.SEED_ADMIN_EMAIL.strip().lower()
    admin_user = db.query(User).filter(User.email == admin_email).first()
    if admin_user is None:
        admin_user = User(
            name="Kitchen Administrator",
            email=admin_email,
            phone="+1 512 555 0199",
            password_hash=hash_password(settings.SEED_ADMIN_PASSWORD),
            role="admin",
            is_active=True,
        )
        db.add(admin_user)

    # 3. Sample Customer User + Address
    customer_email = "demo@hearthandspice.com"
    customer_user = db.query(User).filter(User.email == customer_email).first()
    if customer_user is None:
        customer_user = User(
            name="Aarav Mehta",
            email=customer_email,
            phone="+1 512 555 0142",
            password_hash=hash_password("Customer@123"),
            role="customer",
            is_active=True,
        )
        db.add(customer_user)
        db.flush()

        address = Address(
            user_id=customer_user.id,
            label="Home",
            recipient_name="Aarav Mehta",
            phone="+1 512 555 0142",
            street_address="418 Barton Springs Rd",
            apartment="Apt 304",
            city="Austin",
            state="TX",
            postal_code="78704",
            delivery_instructions="Ring bell at main lobby.",
            is_default=True,
        )
        db.add(address)
        db.flush()

    # 4. Categories
    categories_by_name = {}
    for cat_data in CATEGORIES_DATA:
        slug = _slugify(cat_data["name"])
        cat = db.query(Category).filter(Category.slug == slug).first()
        if cat is None:
            cat = Category(
                name=cat_data["name"],
                slug=slug,
                description=cat_data["description"],
                display_order=cat_data["display_order"],
                is_active=True,
            )
            db.add(cat)
            db.flush()
        categories_by_name[cat.name] = cat

    # 5. Products
    seeded_products = {}
    for prod_data in PRODUCTS_DATA:
        slug = _slugify(prod_data["name"])
        product = db.query(Product).filter(Product.slug == slug).first()
        if product is None:
            category = categories_by_name[prod_data["category"]]
            product = Product(
                category_id=category.id,
                name=prod_data["name"],
                slug=slug,
                description=prod_data["description"],
                price=prod_data["price"],
                image_url=prod_data["image_url"],
                is_veg=prod_data["is_veg"],
                is_available=prod_data["is_available"],
                is_featured=prod_data["is_featured"],
                prep_time_minutes=prod_data["prep_time_minutes"],
                calories=prod_data["calories"],
                customization_options=prod_data["customization_options"],
            )
            db.add(product)
            db.flush()
        seeded_products[product.name] = product

    # 6. Sample Order for initial demo visibility
    existing_sample_order = (
        db.query(Order).filter(Order.order_number == "ORD-20261221-DEMO01").first()
    )
    if existing_sample_order is None and customer_user is not None:
        biryani = seeded_products.get("Hyderabadi Saffron Chicken Dum Biryani")
        lassi = seeded_products.get("Alphonso Mango & Saffron Lassi")
        if biryani is not None and lassi is not None:
            subtotal = Decimal("23.50")
            delivery_fee = Decimal("4.50")
            tax_rate = Decimal("8.00")
            tax_amount = Decimal("1.88")
            total_amount = Decimal("29.88")

            sample_order = Order(
                order_number="ORD-20261221-DEMO01",
                user_id=customer_user.id,
                idempotency_key="seed-demo-order-001",
                status="Preparing",
                payment_method="cash_on_delivery",
                payment_status="pending",
                customer_name=customer_user.name,
                customer_email=customer_user.email,
                customer_phone=customer_user.phone,
                delivery_address_snapshot={
                    "label": "Home",
                    "recipient_name": customer_user.name,
                    "phone": customer_user.phone,
                    "street_address": "418 Barton Springs Rd",
                    "apartment": "Apt 304",
                    "city": "Austin",
                    "state": "TX",
                    "postal_code": "78704",
                    "delivery_instructions": "Ring bell at main lobby.",
                },
                delivery_notes="Please include napkins.",
                subtotal=subtotal,
                delivery_fee=delivery_fee,
                tax_rate=tax_rate,
                tax_amount=tax_amount,
                total_amount=total_amount,
            )
            db.add(sample_order)
            db.flush()

            db.add(
                OrderItem(
                    order_id=sample_order.id,
                    product_id=biryani.id,
                    product_name=biryani.name,
                    product_image_url=biryani.image_url,
                    is_veg=biryani.is_veg,
                    unit_price=biryani.price,
                    quantity=1,
                    line_total=biryani.price,
                    customizations={"Spice Level": "Traditional Medium"},
                    special_instructions=None,
                )
            )
            db.add(
                OrderItem(
                    order_id=sample_order.id,
                    product_id=lassi.id,
                    product_name=lassi.name,
                    product_image_url=lassi.image_url,
                    is_veg=lassi.is_veg,
                    unit_price=lassi.price,
                    quantity=1,
                    line_total=lassi.price,
                    customizations={"Sweetness": "Classic"},
                    special_instructions=None,
                )
            )

    db.commit()

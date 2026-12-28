from decimal import Decimal
import uuid


def _get_available_and_unavailable_products(client):
    products = client.get("/api/products").json()
    available = [p for p in products if p["is_available"]]
    unavailable = [p for p in products if not p["is_available"]]
    return available, unavailable


def test_order_preview_and_authoritative_totals(client):
    available, _ = _get_available_and_unavailable_products(client)
    prod = available[0]
    res = client.post(
        "/api/orders/preview",
        json={"items": [{"product_id": prod["id"], "quantity": 2}]},
    )
    assert res.status_code == 200
    data = res.json()
    expected_subtotal = (Decimal(str(prod["price"])) * 2).quantize(Decimal("0.01"))
    assert Decimal(str(data["subtotal"])) == expected_subtotal
    assert Decimal(str(data["total_amount"])) >= expected_subtotal


def test_place_order_idempotency_and_authorization(client, customer_token, second_customer_token):
    available, _ = _get_available_and_unavailable_products(client)
    prod = available[0]
    idem_key = f"checkout-{uuid.uuid4().hex}"

    payload = {
        "idempotency_key": idem_key,
        "items": [
            {
                "product_id": prod["id"],
                "quantity": 1,
                "special_instructions": "Leave at front porch",
            }
        ],
        "customer_name": "Aarav Mehta",
        "customer_email": "demo@hearthandspice.com",
        "customer_phone": "+1 512 555 0142",
        "delivery_address": {
            "label": "Home",
            "recipient_name": "Aarav Mehta",
            "phone": "+1 512 555 0142",
            "street_address": "418 Barton Springs Rd",
            "apartment": "Apt 304",
            "city": "Austin",
            "state": "TX",
            "postal_code": "78704",
        },
        "payment_method": "test_card",
        "payment_reference": "TEST-4242-DEMO",
    }

    res1 = client.post(
        "/api/orders",
        json=payload,
        headers={"Authorization": f"Bearer {customer_token}"},
    )
    assert res1.status_code == 201
    order1 = res1.json()
    assert order1["order_number"].startswith("ORD-")
    assert order1["payment_status"] == "paid_test"

    # Duplicate submission with same idempotency_key returns existing order without creating a second one
    res2 = client.post(
        "/api/orders",
        json=payload,
        headers={"Authorization": f"Bearer {customer_token}"},
    )
    assert res2.status_code == 201
    assert res2.json()["id"] == order1["id"]

    # Another customer cannot view this order
    other_res = client.get(
        f"/api/orders/{order1['id']}",
        headers={"Authorization": f"Bearer {second_customer_token}"},
    )
    assert other_res.status_code == 403


def test_cannot_order_unavailable_product(client, customer_token):
    _, unavailable = _get_available_and_unavailable_products(client)
    assert len(unavailable) >= 1
    sold_out = unavailable[0]

    res = client.post(
        "/api/orders",
        json={
            "idempotency_key": f"unavail-{uuid.uuid4().hex}",
            "items": [{"product_id": sold_out["id"], "quantity": 1}],
            "customer_name": "Aarav Mehta",
            "customer_email": "demo@hearthandspice.com",
            "customer_phone": "+1 512 555 0142",
            "delivery_address": {
                "recipient_name": "Aarav Mehta",
                "phone": "+1 512 555 0142",
                "street_address": "418 Barton Springs Rd",
                "city": "Austin",
                "postal_code": "78704",
            },
            "payment_method": "cash_on_delivery",
        },
        headers={"Authorization": f"Bearer {customer_token}"},
    )
    assert res.status_code == 400
    assert "unavailable" in res.json()["detail"].lower()

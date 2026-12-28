def test_customer_forbidden_on_admin_endpoints(client, customer_token):
    res = client.get(
        "/api/admin/stats",
        headers={"Authorization": f"Bearer {customer_token}"},
    )
    assert res.status_code == 403


def test_admin_product_crud_and_availability_toggle(client, admin_token):
    categories = client.get("/api/categories").json()
    cat_id = categories[0]["id"]

    create_res = client.post(
        "/api/admin/products",
        json={
            "category_id": cat_id,
            "name": "Crispy Truffle Arancini",
            "description": "Warm risotto spheres with aged parmesan and roasted garlic aioli.",
            "price": "12.50",
            "image_url": "/images/hero-spread.jpg",
            "is_veg": True,
            "is_available": True,
            "is_featured": False,
            "prep_time_minutes": 15,
        },
        headers={"Authorization": f"Bearer {admin_token}"},
    )
    assert create_res.status_code == 201
    product_id = create_res.json()["id"]

    toggle_res = client.patch(
        f"/api/admin/products/{product_id}/availability",
        json={"is_available": False},
        headers={"Authorization": f"Bearer {admin_token}"},
    )
    assert toggle_res.status_code == 200
    assert toggle_res.json()["is_available"] is False

    del_res = client.delete(
        f"/api/admin/products/{product_id}",
        headers={"Authorization": f"Bearer {admin_token}"},
    )
    assert del_res.status_code == 204


def test_admin_order_status_and_settings_update(client, admin_token):
    orders = client.get(
        "/api/admin/orders",
        headers={"Authorization": f"Bearer {admin_token}"},
    ).json()
    assert len(orders) >= 1
    order_id = orders[0]["id"]

    status_res = client.patch(
        f"/api/admin/orders/{order_id}/status",
        json={"status": "Out for Delivery"},
        headers={"Authorization": f"Bearer {admin_token}"},
    )
    assert status_res.status_code == 200
    assert status_res.json()["status"] == "Out for Delivery"

    bad_status = client.patch(
        f"/api/admin/orders/{order_id}/status",
        json={"status": "InvalidState"},
        headers={"Authorization": f"Bearer {admin_token}"},
    )
    assert bad_status.status_code == 422

    settings_res = client.put(
        "/api/admin/settings",
        json={"delivery_fee": "5.00", "tax_rate": "9.50"},
        headers={"Authorization": f"Bearer {admin_token}"},
    )
    assert settings_res.status_code == 200
    assert float(settings_res.json()["delivery_fee"]) == 5.0
    assert float(settings_res.json()["tax_rate"]) == 9.5

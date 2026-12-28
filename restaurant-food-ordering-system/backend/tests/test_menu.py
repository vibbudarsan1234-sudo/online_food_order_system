def test_categories_include_all_required_sections(client):
    res = client.get("/api/categories")
    assert res.status_code == 200
    names = [cat["name"] for cat in res.json()]
    for expected in [
        "Starters",
        "Main Course",
        "Biryanis",
        "Pizza",
        "Burgers",
        "Desserts",
        "Beverages",
    ]:
        assert expected in names


def test_products_filtering_by_category_search_and_availability(client):
    all_res = client.get("/api/products")
    assert all_res.status_code == 200
    all_items = all_res.json()
    assert len(all_items) >= 14

    avail_res = client.get("/api/products", params={"available_only": True})
    assert avail_res.status_code == 200
    avail_items = avail_res.json()
    assert all(item["is_available"] for item in avail_items)
    assert len(avail_items) < len(all_items)

    search_res = client.get("/api/products", params={"search": "Biryani"})
    assert search_res.status_code == 200
    assert any("Biryani" in item["name"] for item in search_res.json())

    veg_res = client.get("/api/products", params={"veg_only": True})
    assert veg_res.status_code == 200
    assert all(item["is_veg"] for item in veg_res.json())


def test_single_product_detail_by_id_and_404(client):
    products = client.get("/api/products").json()
    first_id = products[0]["id"]
    res = client.get(f"/api/products/{first_id}")
    assert res.status_code == 200
    assert res.json()["id"] == first_id

    missing_res = client.get("/api/products/999999")
    assert missing_res.status_code == 404

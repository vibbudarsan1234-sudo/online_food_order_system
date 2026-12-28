def test_register_customer_and_prevent_duplicate_email(client):
    payload = {
        "name": "Priya Sharma",
        "email": "priya@example.com",
        "phone": "+1 512 555 0133",
        "password": "Password123",
    }
    res = client.post("/api/auth/register", json=payload)
    assert res.status_code == 201
    body = res.json()
    assert body["access_token"]
    assert body["user"]["email"] == "priya@example.com"
    assert body["user"]["role"] == "customer"
    assert "password_hash" not in body["user"]

    # Duplicate email returns 409
    dup_res = client.post("/api/auth/register", json=payload)
    assert dup_res.status_code == 409


def test_register_validation_rejects_weak_password(client):
    res = client.post(
        "/api/auth/register",
        json={
            "name": "Test User",
            "email": "weak@example.com",
            "phone": "5551234567",
            "password": "onlyletters",
        },
    )
    assert res.status_code == 422


def test_customer_login_and_me_endpoint(client):
    login_res = client.post(
        "/api/auth/login",
        json={"email": "demo@hearthandspice.com", "password": "Customer@123"},
    )
    assert login_res.status_code == 200
    token = login_res.json()["access_token"]

    me_res = client.get("/api/auth/me", headers={"Authorization": f"Bearer {token}"})
    assert me_res.status_code == 200
    assert me_res.json()["email"] == "demo@hearthandspice.com"


def test_customer_cannot_use_admin_login(client):
    res = client.post(
        "/api/auth/admin/login",
        json={"email": "demo@hearthandspice.com", "password": "Customer@123"},
    )
    assert res.status_code == 403

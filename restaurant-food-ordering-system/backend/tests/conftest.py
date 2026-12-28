import os
import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from app.core.security import create_access_token, hash_password
from app.database import Base, get_db
from app.main import app
from app.models.user import User
from app.services.seed import seed_initial_data


TEST_DB_URL = os.getenv("TEST_DATABASE_URL", "sqlite:///:memory:")


@pytest.fixture()
def db_session():
    connect_args = {"check_same_thread": False} if TEST_DB_URL.startswith("sqlite") else {}
    pool_kwargs = {"poolclass": StaticPool} if TEST_DB_URL == "sqlite:///:memory:" else {}
    engine = create_engine(TEST_DB_URL, connect_args=connect_args, **pool_kwargs)
    TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

    Base.metadata.drop_all(bind=engine)
    Base.metadata.create_all(bind=engine)

    db = TestingSessionLocal()
    try:
        seed_initial_data(db)
        yield db
    finally:
        db.close()
        Base.metadata.drop_all(bind=engine)


@pytest.fixture()
def client(db_session):
    def override_get_db():
        try:
            yield db_session
        finally:
            pass

    app.dependency_overrides[get_db] = override_get_db
    with TestClient(app) as test_client:
        yield test_client
    app.dependency_overrides.clear()


@pytest.fixture()
def customer_token(db_session):
    user = db_session.query(User).filter(User.email == "demo@hearthandspice.com").first()
    return create_access_token(user.id, user.role)


@pytest.fixture()
def second_customer_token(db_session):
    user = User(
        name="Second Diner",
        email="second@hearthandspice.com",
        phone="+1 512 555 0188",
        password_hash=hash_password("Customer@123"),
        role="customer",
        is_active=True,
    )
    db_session.add(user)
    db_session.commit()
    db_session.refresh(user)
    return create_access_token(user.id, user.role)


@pytest.fixture()
def admin_token(db_session):
    admin = db_session.query(User).filter(User.role == "admin").first()
    return create_access_token(admin.id, admin.role)

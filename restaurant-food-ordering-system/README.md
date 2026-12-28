# Hearth & Spice Kitchen — Restaurant Food Ordering System

A full-stack restaurant food ordering platform and kitchen administration portal built with **React (Vite + Tailwind CSS)** and **Python FastAPI (SQLAlchemy + PostgreSQL + Alembic)**.

---

## Features

### Customer Experience
- **Editorial Storefront & Menu**: Homepage hero, 7 food categories (*Starters, Main Course, Biryanis, Pizza, Burgers, Desserts, Beverages*), featured dishes, restaurant story, hours, and contact page.
- **Search & Multi-Filter Menu**: Instant search, category tabs, vegetarian / non-vegetarian dietary filters, and availability filter.
- **Dish Detail & Customization**: Dedicated dish detail page with spice level, portion/size/pairing options, special kitchen instructions, and quantity controls.
- **Persistent Shopping Cart**: Slide-over cart drawer and full cart page with automatic subtotal, delivery charge (with configurable free-delivery threshold), tax breakdown, unavailable-item guards, and `localStorage` persistence.
- **Customer Authentication**: Registration, login, protected checkout/order routes, JWT bearer sessions, and bcrypt password hashing.
- **Checkout & Live Order Tracking**: Saved/new delivery addresses, Cash on Delivery and Test Mode card sandbox (card numbers are never transmitted or stored), idempotency-key duplicate order protection, order confirmation receipt, and real-time order status timeline (`Pending` → `Confirmed` → `Preparing` → `Ready` → `Out for Delivery` → `Delivered`).

### Administrator Dashboard
- **Role-Based Admin Portal**: Separate `/admin/login` enforcing `role == "admin"` on both frontend and backend.
- **Analytics Overview**: Total orders, active orders, revenue (excluding cancelled orders), customer count, and recent orders table.
- **Menu & Image Management**: Create, edit, and delete dishes, upload food photos (`JPEG/PNG/WebP`), and toggle item availability with one click.
- **Category Management**: Create, reorder, activate/hide, and remove categories.
- **Order Operations**: Filter orders by status and update order progress across all 7 statuses.
- **Delivery & Tax Configuration**: Update delivery charge, free-delivery threshold, tax rate percentage, estimated delivery window, and online ordering toggle.

---

## Technology Stack

- **Frontend**: React 18, Vite 5, Tailwind CSS 3, React Router v6, Axios, React Hook Form, Lucide React, Vitest + Testing Library
- **Backend**: Python FastAPI, SQLAlchemy 2.0, PostgreSQL 16, Alembic, Pydantic v2, PyJWT, bcrypt, Pytest + HTTPX

---

## Project Structure

```text
restaurant-food-ordering-system/
├── .env.example
├── docker-compose.yml
├── README.md
├── backend/
│   ├── .env.example
│   ├── alembic.ini
│   ├── pytest.ini
│   ├── requirements.txt
│   ├── alembic/
│   │   ├── env.py
│   │   ├── script.py.mako
│   │   └── versions/
│   │       └── 0001_initial_schema.py
│   ├── app/
│   │   ├── main.py
│   │   ├── config.py
│   │   ├── database.py
│   │   ├── seed_db.py
│   │   ├── core/
│   │   ├── models/
│   │   ├── routers/
│   │   ├── schemas/
│   │   └── services/
│   ├── tests/
│   └── uploads/
└── frontend/
    ├── .env.example
    ├── index.html
    ├── package.json
    ├── postcss.config.js
    ├── tailwind.config.js
    ├── vite.config.js
    ├── vitest.config.js
    ├── public/images/
    └── src/
        ├── api/
        ├── components/
        ├── context/
        ├── pages/
        ├── tests/
        └── utils/
```

---

## Prerequisites

- **Python** 3.11+
- **Node.js** 18+ (LTS) and **npm**
- **PostgreSQL** 15+ (or **Docker** to run the included `docker-compose.yml`)

---

## Setup & Installation

### 1. Start PostgreSQL
Either use your local PostgreSQL instance and create the database/user:

```sql
CREATE USER restaurant_user WITH PASSWORD 'change_me_strong_password';
CREATE DATABASE restaurant_ordering OWNER restaurant_user;
```

Or start PostgreSQL with Docker from the project root:

```bash
docker compose up -d
```

### 2. Backend Setup

```bash
cd backend
python -m venv .venv

# Windows PowerShell:
.venv\Scripts\Activate.ps1
# macOS / Linux:
# source .venv/bin/activate

pip install -r requirements.txt
cp .env.example .env
```

Edit `backend/.env` with your PostgreSQL `DATABASE_URL` and a strong random `SECRET_KEY`.

Run Alembic database migrations and seed realistic sample restaurant data:

```bash
alembic upgrade head
python -m app.seed_db
```

Start the FastAPI backend server (Swagger UI available at `http://localhost:8000/docs`):

```bash
uvicorn app.main:app --reload --port 8000
```

### 3. Frontend Setup

In a new terminal:

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

Open `http://localhost:5173` in your browser.

---

## Seeded Demo Accounts (Development)

> Change default credentials in `.env` before deploying to production.

- **Customer Demo**: `demo@hearthandspice.com` / `Customer@123`
- **Admin Portal** (`/admin/login`): `admin@hearthandspice.com` / `Admin@ChangeMe123`

---

## Running Tests

### Backend Tests (`pytest`)
Uses an isolated in-memory database by default (or set `TEST_DATABASE_URL` to a PostgreSQL test database):

```bash
cd backend
pytest
```

### Frontend Tests (`vitest`)

```bash
cd frontend
npm test
```

### Production Build Check

```bash
cd frontend
npm run build
```

from app.database import Base, SessionLocal, engine
from app.services.seed import seed_initial_data


def run_seed() -> None:
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        seed_initial_data(db)
        print("Database seeded successfully.")
    finally:
        db.close()


if __name__ == "__main__":
    run_seed()

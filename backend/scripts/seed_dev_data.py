import os
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from datetime import datetime

from app.database import Base
from app.models import Category, Task, TaskStatus

# This script is for seeding the development database.
# It expects MYSQL_USER, MYSQL_PASSWORD, and MYSQL_DATABASE environment variables to be set.
MYSQL_USER = os.getenv("MYSQL_USER")
MYSQL_PASSWORD = os.getenv("MYSQL_PASSWORD")
MYSQL_DATABASE = os.getenv("MYSQL_DATABASE")

if not all([MYSQL_USER, MYSQL_PASSWORD, MYSQL_DATABASE]):
    raise ValueError(
        "MYSQL_USER, MYSQL_PASSWORD, or MYSQL_DATABASE environment variable is not set."
    )

SQLALCHEMY_DATABASE_URL = (
    f"mysql+pymysql://{MYSQL_USER}:{MYSQL_PASSWORD}@db/{MYSQL_DATABASE}"
)

engine = create_engine(SQLALCHEMY_DATABASE_URL)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)


def seed_data():
    Base.metadata.create_all(bind=engine)  # Create tables

    db = SessionLocal()
    try:
        # Create Categories
        category1 = Category(
            name="仕事",
            position=1.0,
            created_at=datetime.now(),
            updated_at=datetime.now(),
        )
        category2 = Category(
            name="プライベート",
            position=2.0,
            created_at=datetime.now(),
            updated_at=datetime.now(),
        )
        category3 = Category(
            name="学習",
            position=3.0,
            created_at=datetime.now(),
            updated_at=datetime.now(),
        )
        db.add_all([category1, category2, category3])
        db.commit()

        # Refresh categories to get their IDs
        db.refresh(category1)
        db.refresh(category2)
        db.refresh(category3)

        # Create Tasks
        task1 = Task(
            category_id=category1.id,
            title="資料作成",
            status=TaskStatus.todo,
            position=1.0,
            created_at=datetime.now(),
            updated_at=datetime.now(),
        )
        task2 = Task(
            category_id=category1.id,
            title="会議準備",
            status=TaskStatus.todo,
            position=2.0,
            created_at=datetime.now(),
            updated_at=datetime.now(),
        )
        task3 = Task(
            category_id=category2.id,
            title="買い物",
            status=TaskStatus.todo,
            position=1.0,
            created_at=datetime.now(),
            updated_at=datetime.now(),
        )
        task4 = Task(
            category_id=category3.id,
            title="Python学習",
            status=TaskStatus.doing,
            position=1.0,
            created_at=datetime.now(),
            updated_at=datetime.now(),
        )
        db.add_all([task1, task2, task3, task4])
        db.commit()

        print("Dummy data seeded successfully!")

    except Exception as e:
        db.rollback()
        print(f"Error seeding data: {e}")
    finally:
        db.close()


if __name__ == "__main__":
    seed_data()

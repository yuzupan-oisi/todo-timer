import os
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from datetime import datetime, timedelta # timedelta を追加

from app.database import Base
from app.models import Category, Task, TaskStatus, TimeLog # TimeLog を追加

# This script is for seeding the development database.
# It expects DATABASE_URL environment variable to be set.
DATABASE_URL = os.getenv("DATABASE_URL")

if not DATABASE_URL:
    raise ValueError(
        "DATABASE_URL environment variable is not set."
    )

SQLALCHEMY_DATABASE_URL = DATABASE_URL

engine = create_engine(SQLALCHEMY_DATABASE_URL)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)


def seed_data():
    Base.metadata.drop_all(bind=engine)  # Drop existing tables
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
            status=TaskStatus.completed, # 完了済みに変更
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

        # Refresh tasks to get their IDs
        db.refresh(task1)
        db.refresh(task2)
        db.refresh(task3)
        db.refresh(task4)

        # Create TimeLogs for completed tasks
        timelog1 = TimeLog(
            task_id=task2.id, # 会議準備 (完了済み)
            start_time=datetime.now() - timedelta(minutes=60),
            end_time=datetime.now() - timedelta(minutes=30),
        )
        timelog2 = TimeLog(
            task_id=task4.id, # Python学習 (進行中)
            start_time=datetime.now() - timedelta(minutes=90),
            end_time=datetime.now() - timedelta(minutes=45),
        )
        db.add_all([timelog1, timelog2])
        db.commit()


        print("Dummy data seeded successfully!")

    except Exception as e:
        db.rollback()
        print(f"Error seeding data: {e}")
    finally:
        db.close()


if __name__ == "__main__":
    seed_data()

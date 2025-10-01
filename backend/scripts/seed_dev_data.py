# docker-compose exec backend python /app/scripts/seed_dev_data.py で実行

import os
import json
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from datetime import datetime, timedelta

from app.database import Base
from app.models import Category, Task, TaskStatus, TimeLog

# This script is for seeding the development database.
# It expects DATABASE_URL environment variable to be set.
DATABASE_URL = os.getenv("DATABASE_URL")

if not DATABASE_URL:
    raise ValueError("DATABASE_URL environment variable is not set.")

SQLALCHEMY_DATABASE_URL = DATABASE_URL

engine = create_engine(SQLALCHEMY_DATABASE_URL)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

SEED_DATA_FILE = os.path.join(os.path.dirname(__file__), "seed_data.json")


def seed_data():
    Base.metadata.drop_all(bind=engine)  # Drop existing tables
    Base.metadata.create_all(bind=engine)  # Create tables

    db = SessionLocal()
    try:
        with open(SEED_DATA_FILE, "r", encoding="utf-8") as f:
            seed_data_json = json.load(f)

        category_map = {}
        task_map = {}
        all_tasks = []
        all_timelogs = []

        # Create Categories and Tasks
        for cat_data in seed_data_json:
            category = Category(
                name=cat_data["name"],
                position=cat_data["position"],
                created_at=datetime.now(),
                updated_at=datetime.now(),
            )
            db.add(category)
            db.flush()  # Flush to get category.id
            db.refresh(category)
            category_map[category.name] = category

            for task_data in cat_data["tasks"]:
                task = Task(
                    category_id=category.id,
                    title=task_data["title"],
                    status=TaskStatus[task_data["status"]],  # Convert string to enum
                    position=task_data["position"],
                    created_at=datetime.now(),
                    updated_at=datetime.now(),
                )
                db.add(task)
                all_tasks.append(task)

        db.commit()

        # Refresh all tasks to get their IDs
        for task in all_tasks:
            db.refresh(task)
            task_map[task.title] = task

        # Create TimeLogs
        for cat_data in seed_data_json:
            for task_data in cat_data["tasks"]:
                if "timelogs" in task_data:
                    task = task_map[task_data["title"]]
                    for timelog_data in task_data["timelogs"]:
                        now = datetime.now()
                        start_time = now
                        end_time = now

                        if "start_offset_minutes" in timelog_data:
                            start_time -= timedelta(
                                minutes=timelog_data["start_offset_minutes"]
                            )
                        if "end_offset_minutes" in timelog_data:
                            end_time -= timedelta(
                                minutes=timelog_data["end_offset_minutes"]
                            )
                        if "start_offset_hours" in timelog_data:
                            start_time -= timedelta(
                                hours=timelog_data["start_offset_hours"]
                            )
                        if "end_offset_hours" in timelog_data:
                            end_time -= timedelta(
                                hours=timelog_data["end_offset_hours"]
                            )
                        if "start_offset_days" in timelog_data:
                            start_time -= timedelta(
                                days=timelog_data["start_offset_days"]
                            )
                        if "end_offset_days" in timelog_data:
                            end_time -= timedelta(days=timelog_data["end_offset_days"])

                        timelog = TimeLog(
                            task_id=task.id,
                            start_time=start_time,
                            end_time=end_time,
                        )
                        all_timelogs.append(timelog)

        db.add_all(all_timelogs)
        db.commit()

        print("Dummy data seeded successfully!")

    except Exception as e:
        db.rollback()
        print(f"Error seeding data: {e}")
    finally:
        db.close()


if __name__ == "__main__":
    seed_data()

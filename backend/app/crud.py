from sqlalchemy.orm import Session
from typing import List

from . import models, schemas
from .models import TaskStatus


# Category CRUD
def get_categories(
    db: Session, skip: int = 0, limit: int = 100
) -> List[models.Category]:
    """
    カテゴリーを複数取得します。
    リレーションシップに基づいてタスクも一緒に読み込みます。
    """
    return db.query(models.Category).offset(skip).limit(limit).all()


def create_category(db: Session, category: schemas.CategoryCreate) -> models.Category:
    """
    新しいカテゴリーを作成します。
    """
    db_category = models.Category(name=category.name, position=category.position)
    db.add(db_category)
    db.commit()
    db.refresh(db_category)
    return db_category


# Task CRUD
def get_tasks(db: Session, skip: int = 0, limit: int = 100) -> List[models.Task]:
    """
    タスクを複数取得します。
    """
    return db.query(models.Task).offset(skip).limit(limit).all()


def create_task(db: Session, task: schemas.TaskCreate) -> models.Task:
    """
    新しいタスクを作成します。
    """
    db_task = models.Task(**task.model_dump(), status=TaskStatus.todo)
    db.add(db_task)
    db.commit()
    db.refresh(db_task)
    return db_task

from sqlalchemy.orm import Session
from typing import List

from . import models, schemas
from .models import TaskStatus


from sqlalchemy import func, case, text
from sqlalchemy.orm import selectinload


# Category CRUD
def _get_category_summary_subquery(db: Session):
    """
    カテゴリーごとのタスク数、完了タスク数、合計経過時間の集計サブクエリを生成します。
    """
    total_tasks_sub = func.count(models.Task.id).label("total_tasks")
    completed_tasks_sub = func.count(
        case((models.Task.status == TaskStatus.completed, models.Task.id))
    ).label("completed_tasks")
    # MySQLのTIMESTAMPDIFF関数を直接使用し、秒単位で差分を計算
    total_elapsed_time_sub = func.coalesce(
        func.sum(
            func.timestampdiff(
                text("SECOND"), models.TimeLog.start_time, models.TimeLog.end_time
            )
        ),
        0,
    ).label("total_elapsed_time")

    return (
        db.query(
            models.Category.id.label("category_id"),
            total_tasks_sub,
            completed_tasks_sub,
            total_elapsed_time_sub,
        )
        .outerjoin(models.Task, models.Category.id == models.Task.category_id)
        .outerjoin(models.TimeLog, models.Task.id == models.TimeLog.task_id)
        .group_by(models.Category.id)
        .subquery()
    )


def get_categories_with_summary(db: Session) -> List[schemas.CategoryWithSummary]:
    """
    すべてのカテゴリーを、関連するタスクの集計情報と共に取得します。
    """
    summary_subquery = _get_category_summary_subquery(db)

    results = (
        db.query(
            models.Category,
            summary_subquery.c.total_tasks,
            summary_subquery.c.completed_tasks,
            summary_subquery.c.total_elapsed_time,
        )
        .outerjoin(
            summary_subquery, models.Category.id == summary_subquery.c.category_id
        )
        .order_by(models.Category.position)
        .options(
            selectinload(models.Category.tasks).selectinload(models.Task.time_logs)
        )
        .all()
    )

    categories_with_summary = []
    for category, total, completed, elapsed in results:
        cat_summary = schemas.CategoryWithSummary(
            id=category.id,
            name=category.name,
            position=category.position,
            created_at=category.created_at,
            updated_at=category.updated_at,
            tasks=category.tasks,
            total_tasks=total or 0,
            completed_tasks=completed or 0,
            total_elapsed_time=int(elapsed or 0),
        )
        categories_with_summary.append(cat_summary)

    return categories_with_summary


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

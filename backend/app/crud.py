from datetime import datetime
from typing import List

from sqlalchemy.orm import Session

from . import models, schemas
from .models import TaskStatus


from sqlalchemy import func, case
from sqlalchemy.orm import selectinload


def _calculate_elapsed_time(time_logs: List[models.TimeLog]) -> float:
    """
    TimeLogのリストから合計経過時間を計算します。
    """
    total_seconds = 0.0
    for log in time_logs:
        start = log.start_time
        end = log.end_time if log.end_time else datetime.now()
        if start and end:
            total_seconds += (end - start).total_seconds()
    return total_seconds


# Category CRUD
def _get_category_summary_subquery(db: Session):
    """
    カテゴリーごとのタスク数、完了タスク数、合計経過時間の集計サブクエリを生成します。
    """
    total_task_count_sub = func.count(models.Task.id).label("total_task_count")
    completed_task_count_sub = func.count(
        case((models.Task.status == TaskStatus.completed, models.Task.id))
    ).label("completed_task_count")
    # MySQLのTIMESTAMPDIFF関数を直接使用し、秒単位で差分を計算
    total_elapsed_time_sub = func.coalesce(
        func.sum(
            func.unix_timestamp(func.coalesce(models.TimeLog.end_time, func.now()))
            - func.unix_timestamp(models.TimeLog.start_time)
        ),
        0,
    ).label("total_elapsed_time")

    return (
        db.query(
            models.Category.id.label("category_id"),
            total_task_count_sub,
            completed_task_count_sub,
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
            summary_subquery.c.total_task_count,
            summary_subquery.c.completed_task_count,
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
            tasks=[
                schemas.Task(
                    id=task.id,
                    category_id=task.category_id,
                    title=task.title,
                    status=task.status,
                    position=task.position,
                    completed_at=task.completed_at,
                    created_at=task.created_at,
                    updated_at=task.updated_at,
                    elapsed_time=_calculate_elapsed_time(task.time_logs),
                )
                for task in category.tasks
            ],
            total_task_count=total or 0,
            completed_task_count=completed or 0,
            total_elapsed_time=float(elapsed or 0.0),
        )
        categories_with_summary.append(cat_summary)

    return categories_with_summary


def create_category(db: Session, category: schemas.CategoryCreate) -> models.Category:
    """
    新しいカテゴリーを作成します。positionは自動採番されます。
    """
    max_position = db.query(func.max(models.Category.position)).scalar()
    new_position = (max_position or 0) + 1
    db_category = models.Category(name=category.name, position=new_position)
    db.add(db_category)
    db.commit()
    db.refresh(db_category)
    return db_category


def get_category(db: Session, category_id: int) -> models.Category | None:
    """
    指定されたIDを持つカテゴリーをデータベースから取得します。
    """
    return db.query(models.Category).filter(models.Category.id == category_id).first()


# Task CRUD
def get_tasks(db: Session, skip: int = 0, limit: int = 100) -> List[schemas.Task]:
    """
    タスクを複数取得します。
    """
    db_tasks = (
        db.query(models.Task)
        .options(selectinload(models.Task.time_logs))
        .offset(skip)
        .limit(limit)
        .all()
    )

    tasks_with_elapsed_time = []
    for task in db_tasks:
        elapsed_time = _calculate_elapsed_time(task.time_logs)
        tasks_with_elapsed_time.append(
            schemas.Task(
                id=task.id,
                category_id=task.category_id,
                title=task.title,
                status=task.status,
                position=task.position,
                completed_at=task.completed_at,
                created_at=task.created_at,
                updated_at=task.updated_at,
                elapsed_time=elapsed_time,
            )
        )
    return tasks_with_elapsed_time


def create_task(db: Session, task: schemas.TaskCreate) -> models.Task:
    """
    新しいタスクを作成します。positionは自動採番されます。
    """
    max_position = (
        db.query(func.max(models.Task.position))
        .filter(models.Task.category_id == task.category_id)
        .scalar()
    )
    new_position = (max_position or 0) + 1
    db_task = models.Task(
        title=task.title,
        category_id=task.category_id,
        status=TaskStatus.todo,
        position=new_position,
    )
    db.add(db_task)
    db.commit()
    db.refresh(db_task)
    return db_task

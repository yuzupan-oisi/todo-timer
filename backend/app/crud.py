from datetime import datetime
from typing import List

from sqlalchemy.orm import Session, selectinload
from sqlalchemy import func, case

from . import models, schemas, exceptions
from .models import TaskStatus


def _convert_db_task_to_schema(task: models.Task) -> schemas.Task:
    """
    DBモデルのTaskをAPIスキーマのTaskに変換し、経過時間を計算します。
    """
    # タイムログのduration_secondsを合計して総経過時間を計算
    total_seconds = sum(log.duration_seconds for log in task.time_logs)

    return schemas.Task(
        id=task.id,
        category_id=task.category_id,
        title=task.title,
        status=task.status,
        position=task.position,
        completed_at=task.completed_at,
        created_at=task.created_at,
        updated_at=task.updated_at,
        elapsed_time=total_seconds,  # elapsed_time を再度設定
        time_logs=[schemas.TimeLog.model_validate(log) for log in task.time_logs],
    )


# Category CRUD
def _get_category_summary_subquery(db: Session):
    """
    カテゴリーごとのタスク数、完了タスク数、合計経過時間の集計サブクエリを生成します。
    """
    total_task_count_sub = func.count(models.Task.id).label("total_task_count")
    untrashed_task_count_sub = func.count(
        case((models.Task.status != TaskStatus.trash, models.Task.id))
    ).label("untrashed_task_count")
    completed_task_count_sub = func.count(
        case((models.Task.status == TaskStatus.completed, models.Task.id))
    ).label("completed_task_count")
    total_elapsed_time_sub = func.coalesce(
        func.sum(models.TimeLog.duration_seconds), 0
    ).label("total_elapsed_time")

    return (
        db.query(
            models.Category.id.label("category_id"),
            total_task_count_sub,
            untrashed_task_count_sub,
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
            summary_subquery.c.untrashed_task_count,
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
    for category, total, untrashed, completed, elapsed in results:
        # タスクをステータスごとにフィルタリング
        grouped_tasks = {
            TaskStatus.todo: [],
            TaskStatus.doing: [],
            TaskStatus.paused: [],
            TaskStatus.completed: [],
            TaskStatus.trash: [],
        }
        for task in category.tasks:
            schema_task = _convert_db_task_to_schema(task)
            if schema_task.status in grouped_tasks:
                grouped_tasks[schema_task.status].append(schema_task)

        todo_tasks = (
            grouped_tasks[TaskStatus.todo]
            + grouped_tasks[TaskStatus.doing]
            + grouped_tasks[TaskStatus.paused]
        )
        completed_tasks = grouped_tasks[TaskStatus.completed]
        trash_tasks = grouped_tasks[TaskStatus.trash]

        cat_summary = schemas.CategoryWithSummary(
            id=category.id,
            name=category.name,
            position=category.position,
            created_at=category.created_at,
            updated_at=category.updated_at,
            tasks=todo_tasks,  # todo, doing, paused のタスクを割り当てる
            completed_tasks=completed_tasks,  # 完了済みタスクを割り当てる
            trash_tasks=trash_tasks,  # ゴミ箱タスクを割り当てる
            total_task_count=total or 0,
            untrashed_task_count=untrashed or 0,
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


def get_category(db: Session, category_id: int) -> models.Category:
    """
    指定されたIDを持つカテゴリーをデータベースから取得します。
    見つからない場合は ResourceNotFound 例外を発生させます。
    """
    category = (
        db.query(models.Category).filter(models.Category.id == category_id).first()
    )
    if not category:
        raise exceptions.ResourceNotFound(f"Category with id {category_id} not found")
    return category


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
    return [_convert_db_task_to_schema(task) for task in db_tasks]


def create_task(db: Session, task: schemas.TaskCreate) -> models.Task:
    """
    新しいタスクを作成します。positionは自動採番されます。
    指定されたcategory_idが存在しない場合はResourceNotFound例外が発生します。
    """
    # 指定されたcategory_idが存在するかチェック (存在しない場合はget_categoryが例外を出す)
    get_category(db, task.category_id)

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


def update_task_status(
    db: Session, task_id: int, new_status: models.TaskStatus
) -> models.Task:
    """
    タスクのステータスを更新します。

    Args:
        db (Session): データベースセッション。
        task_id (int): 更新対象のタスクID。
        new_status (models.TaskStatus): 新しいステータス。

    Returns:
        models.Task: 更新されたタスクオブジェクト。

    Raises:
        ResourceNotFound: タスクが見つからない場合に発生します。
    """
    task = db.query(models.Task).filter(models.Task.id == task_id).first()

    if not task:
        raise exceptions.ResourceNotFound(f"Task with id {task_id} not found")

    task.status = new_status

    if new_status == TaskStatus.completed:
        task.completed_at = datetime.now()
    else:  # completed 以外のステータスに変更された場合は completed_at を None にする
        task.completed_at = None

    db.add(task)
    db.commit()
    db.refresh(task)
    return task


def start_task(db: Session, task_id: int) -> models.Task:
    """
    タスクの計測を開始または再開します。
    - 他に 'doing' 状態のタスクがあれば 'paused' に更新します。
    - 対象タスクのステータスを 'doing' に更新します。
    - 新しいタイムログエントリを作成します。
    """
    # 他に 'doing' 状態のタスクがあれば 'paused' にする
    doing_task = (
        db.query(models.Task)
        .filter(models.Task.status == TaskStatus.doing, models.Task.id != task_id)
        .first()
    )
    if doing_task:
        _stop_task_internal(db, doing_task.id)

    # 対象タスクを取得
    task = db.query(models.Task).filter(models.Task.id == task_id).first()
    if not task:
        raise exceptions.ResourceNotFound(f"Task with id {task_id} not found")

    # 完了済みのタスクは開始できない
    if task.status == TaskStatus.completed:
        raise exceptions.ResourceConflict(message="完了済みのタスクは開始できません。")

    # タスクのステータスを 'doing' に更新
    task.status = TaskStatus.doing

    # 新しいタイムログを作成
    new_time_log = models.TimeLog(
        task_id=task_id,
        start_time=datetime.now(),
        duration_seconds=0,
        entry_type=models.TimeLogEntryType.timer,
    )
    db.add(new_time_log)
    db.commit()
    db.refresh(task)
    return task


def _stop_task_internal(db: Session, task_id: int) -> models.Task:
    """
    タスクの計測を停止します。（コミットとリフレッシュは行わない）
    - タスクのステータスを 'paused' に更新します。
    - 最新のタイムログの end_time と duration_seconds を更新します。
    """
    task = (
        db.query(models.Task)
        .options(selectinload(models.Task.time_logs))
        .filter(models.Task.id == task_id)
        .first()
    )
    if not task:
        raise exceptions.ResourceNotFound(f"Task with id {task_id} not found")

    # doing状態のタスクでない場合は停止できない
    if task.status != TaskStatus.doing:
        raise exceptions.ResourceConflict(
            message="実行中でないタスクは停止できません。"
        )

    task.status = TaskStatus.paused

    # 最新のタイムログを取得
    latest_log = (
        db.query(models.TimeLog)
        .filter(models.TimeLog.task_id == task_id)
        .order_by(models.TimeLog.start_time.desc())
        .first()
    )

    if latest_log and not latest_log.end_time:
        latest_log.end_time = datetime.now()
        duration = latest_log.end_time - latest_log.start_time
        latest_log.duration_seconds = int(duration.total_seconds())

    return task


def stop_task(db: Session, task_id: int) -> models.Task:
    """
    タスクの計測を停止します。
    - タスクのステータスを 'paused' に更新します。
    - 最新のタイムログの end_time と duration_seconds を更新します。
    """
    task = _stop_task_internal(db, task_id)
    db.commit()
    db.refresh(task)
    return task


def complete_task(db: Session, task_id: int) -> models.Task:
    """
    タスクを完了します。
    - 'doing' 状態であれば、計測を停止します。
    - タスクのステータスを 'completed' に更新し、完了時刻を記録します。
    """
    task = db.query(models.Task).filter(models.Task.id == task_id).first()
    if not task:
        raise exceptions.ResourceNotFound(f"Task with id {task_id} not found")

    if task.status == TaskStatus.doing:
        _stop_task_internal(db, task_id)

    task.status = TaskStatus.completed
    task.completed_at = datetime.now()

    db.commit()
    db.refresh(task)
    return task


def update_time_log(
    db: Session, timelog_id: int, time_log_update: schemas.TimeLogUpdate
) -> models.TimeLog:
    """
    タイムログの期間とメモを手動で更新します。
    """
    time_log = db.query(models.TimeLog).filter(models.TimeLog.id == timelog_id).first()
    if not time_log:
        raise exceptions.ResourceNotFound(f"TimeLog with id {timelog_id} not found")

    time_log.duration_seconds = time_log_update.duration_seconds
    time_log.memo = time_log_update.memo
    time_log.entry_type = models.TimeLogEntryType.manual

    db.commit()
    db.refresh(time_log)
    return time_log


def adjust_task_time(
    db: Session,
    task_id: int,
    duration_seconds_change: int,
) -> models.Task:
    """
    タスクの計測時間を手動で調整します。
    新しい手動タイムログエントリを作成します。
    合計経過時間が負にならないように調整します。
    """
    task = (
        db.query(models.Task)
        .options(selectinload(models.Task.time_logs))
        .filter(models.Task.id == task_id)
        .first()
    )
    if not task:
        raise exceptions.ResourceNotFound(f"Task with id {task_id} not found")

    # 現在の合計時間を計算
    current_total_seconds = sum(log.duration_seconds for log in task.time_logs)

    # 変更後の合計時間が負になる場合は、変更量を調整して0にする
    if current_total_seconds + duration_seconds_change < 0:
        duration_seconds_change = -current_total_seconds

    # 変更量が0の場合は、ログを作成する必要はない
    if duration_seconds_change == 0:
        return task

    # 新しい手動タイムログエントリを作成
    new_time_log = models.TimeLog(
        task_id=task_id,
        duration_seconds=duration_seconds_change,
        entry_type=models.TimeLogEntryType.manual,
    )
    db.add(new_time_log)
    db.commit()
    db.refresh(task)
    return task

from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session
from typing import List

from .. import crud, schemas, exceptions
from ..dependencies import get_db
from ..models import TaskStatus

router = APIRouter()


def _update_status_and_get_response(
    task_id: int, new_status: TaskStatus, db: Session
) -> schemas.Task:
    """
    タスクのステータスを更新し、APIレスポンス用のスキーマに変換する共通関数。
    """
    updated_db_task = crud.update_task_status(
        db=db, task_id=task_id, new_status=new_status
    )
    # crud層から返されたDBモデルをAPIスキーマに変換する
    return crud._convert_db_task_to_schema(updated_db_task)


@router.get(
    "/api/tasks",
    response_model=List[schemas.Task],
    summary="タスク一覧を取得",
    description="登録されているすべてのタスクを一覧で取得します。",
)
def read_tasks(
    skip: int = 0, limit: int = 100, db: Session = Depends(get_db)
) -> List[schemas.Task]:
    """
    タスク一覧を取得するAPIエンドポイント。
    """
    tasks = crud.get_tasks(db, skip=skip, limit=limit)
    return tasks


@router.post(
    "/api/tasks",
    response_model=schemas.Task,
    status_code=status.HTTP_201_CREATED,
    summary="新しいタスクを作成",
    description="新しいタスクを登録します。",
)
def create_task(
    task: schemas.TaskCreate, db: Session = Depends(get_db)
) -> schemas.Task:
    """
    新しいタスクを作成するAPIエンドポイント。
    カテゴリが存在しない場合は422エラーを返します。
    """
    try:
        db_task = crud.create_task(db=db, task=task)
        # DBモデルをAPIスキーマに明示的に変換する
        return crud._convert_db_task_to_schema(db_task)
    except exceptions.ResourceNotFound:
        raise exceptions.InvalidInputError(
            message="指定されたカテゴリIDは存在しません。",
            field=("body", "category_id"),
        )


@router.patch(
    "/api/tasks/{task_id}/start",
    response_model=schemas.Task,
    summary="タスクの計測を開始",
    description="指定されたタスクの計測を開始または再開します。",
)
def start_task(task_id: int, db: Session = Depends(get_db)) -> schemas.Task:
    """
    タスクの計測を開始するAPIエンドポイント。
    """
    db_task = crud.start_task(db=db, task_id=task_id)
    return crud._convert_db_task_to_schema(db_task)


@router.patch(
    "/api/tasks/{task_id}/stop",
    response_model=schemas.Task,
    summary="タスクの計測を停止",
    description="指定されたタスクの計測を一時停止します。",
)
def stop_task(task_id: int, db: Session = Depends(get_db)) -> schemas.Task:
    """
    タスクの計測を停止するAPIエンドポイント。
    """
    db_task = crud.stop_task(db=db, task_id=task_id)
    return crud._convert_db_task_to_schema(db_task)


@router.patch(
    "/api/tasks/{task_id}/complete",
    response_model=schemas.Task,
    summary="タスクを完了状態にする",
    description="指定されたタスクを完了状態にします。計測中の場合はタイマーも停止します。",
)
def complete_task(task_id: int, db: Session = Depends(get_db)) -> schemas.Task:
    """
    タスクを完了状態にするAPIエンドポイント。
    """
    db_task = crud.complete_task(db=db, task_id=task_id)
    return crud._convert_db_task_to_schema(db_task)


@router.patch(
    "/api/tasks/{task_id}/adjust_time",
    response_model=schemas.Task,
    summary="タスクの計測時間を手動で調整",
    description="指定されたタスクの計測時間を手動で調整します。新しい手動タイムログエントリが作成されます。",
)
def adjust_task_time(
    task_id: int,
    adjustment: schemas.TaskTimeAdjustment,
    db: Session = Depends(get_db),
) -> schemas.Task:
    """
    タスクの計測時間を手動で調整するAPIエンドポイント。
    """
    db_task = crud.adjust_task_time(
        db=db,
        task_id=task_id,
        duration_seconds_change=adjustment.duration_seconds_change,
    )
    return crud._convert_db_task_to_schema(db_task)


@router.patch(
    "/api/tasks/{task_id}/trash",
    response_model=schemas.Task,
    summary="タスクをゴミ箱に移動する",
    description="指定されたタスクのステータスを「ゴミ箱(trash)」に更新します。",
)
def trash_task(task_id: int, db: Session = Depends(get_db)) -> schemas.Task:
    """
    タスクをゴミ箱に移動するAPIエンドポイント。
    """
    return _update_status_and_get_response(
        task_id=task_id, new_status=TaskStatus.trash, db=db
    )


@router.patch(
    "/api/tasks/{task_id}/restore",
    response_model=schemas.Task,
    summary="タスクを元の状態に戻す",
    description="指定されたタスクのステータスを「未完了(todo)」に戻します。",
)
def restore_task(task_id: int, db: Session = Depends(get_db)) -> schemas.Task:
    """
    タスクを元の状態に戻すAPIエンドポイント。
    """
    return _update_status_and_get_response(
        task_id=task_id, new_status=TaskStatus.todo, db=db
    )

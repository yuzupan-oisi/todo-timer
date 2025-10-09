from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session
from typing import List

from .. import crud, schemas, exceptions
from ..dependencies import get_db

router = APIRouter()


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
    status_code=status.HTTP_201_CREATED,  # 201 Created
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
        return db_task
    except exceptions.ResourceNotFound:
        raise exceptions.InvalidInputError(
            message="指定されたカテゴリIDは存在しません。",
            field=("body", "category_id"),
        )


@router.patch(
    "/api/tasks/{task_id}/complete",
    response_model=schemas.Task,
    summary="タスクを完了状態にする",
    description="指定されたタスクのステータスを「完了(completed)」に更新します。",
)
def complete_task(task_id: int, db: Session = Depends(get_db)) -> schemas.Task:
    """
    タスクを完了状態にするAPIエンドポイント。
    """
    updated_task = crud.update_task_status(
        db=db, task_id=task_id, new_status=crud.models.TaskStatus.completed
    )
    return updated_task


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
    updated_task = crud.update_task_status(
        db=db, task_id=task_id, new_status=crud.models.TaskStatus.trash
    )
    return updated_task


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
    updated_task = crud.update_task_status(
        db=db, task_id=task_id, new_status=crud.models.TaskStatus.todo
    )
    return updated_task

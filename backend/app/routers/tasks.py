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
    status_code=201,
    summary="新しいタスクを作成",
    description="新しいタスクを登録します。",
)
def create_task(task: schemas.TaskCreate, db: Session = Depends(get_db)) -> schemas.Task:
    """
    新しいタスクを作成するAPIエンドポイント。
    """
    db_task = crud.create_task(db=db, task=task)
    if db_task is None:
        raise exceptions.InvalidInputError(
            message="指定されたカテゴリは有効ではありません。", field=["body", "category_id"]
        )
    return db_task

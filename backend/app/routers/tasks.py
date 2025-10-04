from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List

from .. import crud, schemas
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
def create_task(
    task: schemas.TaskCreate, db: Session = Depends(get_db)
) -> schemas.Task:
    """
    新しいタスクを作成するAPIエンドポイント。
    """
    # カテゴリーの存在チェック
    db_category = crud.get_category(db, category_id=task.category_id)
    if db_category is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Category not found"
        )

    return crud.create_task(db=db, task=task)

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from .. import crud, schemas
from ..dependencies import get_db

router = APIRouter()


@router.post(
    "/api/tasks",
    response_model=schemas.Task,
    status_code=201,
    summary="新しいタスクを作成",
    description="タスク管理システムに新しいタスクを登録します。タイトルは必須で、説明は任意です。",
)
def create_task(
    task: schemas.TaskCreate, db: Session = Depends(get_db)
) -> schemas.Task:
    """新しいタスクを作成するAPIエンドポイント。

    Args:
        task: リクエストボディから受け取るタスクデータ。
        db: データベースセッション。

    Returns:
        作成されたタスクの情報。
    """
    return crud.create_task(db=db, task=task)

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from .. import crud, schemas
from ..dependencies import get_db

router = APIRouter()

@router.post("/api/tasks", response_model=schemas.Task, status_code=201)
def create_task(task: schemas.TaskCreate, db: Session = Depends(get_db)):
    """
    新しいタスクを作成します。

    - **title**: タスクのタイトル (必須)
    - **description**: タスクの説明 (任意)
    """
    return crud.create_task(db=db, task=task)

from sqlalchemy.orm import Session
from . import models, schemas


def create_task(db: Session, task: schemas.TaskCreate) -> models.Task:
    """新しいタスクをデータベースに保存します。

    Args:
        db: データベースセッション。
        task: 作成するタスクのデータ (タイトルと説明)。

    Returns:
        データベースに保存されたタスクオブジェクト。
    """
    db_task = models.Task(title=task.title, description=task.description)
    db.add(db_task)
    db.commit()
    db.refresh(db_task)
    return db_task

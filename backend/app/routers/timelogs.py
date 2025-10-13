from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from .. import crud, schemas
from ..dependencies import get_db

router = APIRouter()


@router.patch(
    "/api/timelogs/{timelog_id}",
    response_model=schemas.TimeLog,
    summary="タイムログを手動更新",
    description="指定されたタイムログの duration_seconds と memo を手動で更新します。",
)
def update_time_log(
    timelog_id: int,
    time_log_update: schemas.TimeLogUpdate,
    db: Session = Depends(get_db),
) -> schemas.TimeLog:
    """
    タイムログを手動で更新するAPIエンドポイント。
    """
    updated_log = crud.update_time_log(
        db=db, timelog_id=timelog_id, time_log_update=time_log_update
    )
    return schemas.TimeLog.model_validate(updated_log)

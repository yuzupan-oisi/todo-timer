from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from typing import List

from .. import crud, schemas
from ..dependencies import get_db

router = APIRouter()


@router.get(
    "/api/categories",
    response_model=List[schemas.Category],
    summary="カテゴリー一覧を取得",
    description="登録されているすべてのカテゴリーを、関連するタスクも含めて一覧で取得します。",
)
def read_categories(
    skip: int = 0, limit: int = 100, db: Session = Depends(get_db)
) -> List[schemas.Category]:
    """
    カテゴリー一覧を取得するAPIエンドポイント。
    """
    categories = crud.get_categories(db, skip=skip, limit=limit)
    return categories

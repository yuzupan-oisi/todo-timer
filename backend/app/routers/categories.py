from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from typing import List

from .. import crud, schemas
from ..dependencies import get_db

router = APIRouter()


@router.get(
    "/api/categories",
    response_model=List[schemas.CategoryWithSummary],
    summary="カテゴリーとタスクの一覧（集計情報付き）を取得",
    description="登録されているすべてのカテゴリーを、タスクの集計情報（総数、完了数、合計時間）および関連タスクと共に一覧で取得します。",
)
def read_categories_with_summary(
    db: Session = Depends(get_db),
) -> List[schemas.CategoryWithSummary]:
    """
    集計情報付きのカテゴリー一覧を取得するAPIエンドポイント。
    """
    categories = crud.get_categories_with_summary(db=db)
    return categories


@router.post(
    "/api/categories",
    response_model=schemas.Category,
    status_code=201,  # 201 Created を明示的に指定
    summary="新しいカテゴリーを作成",
    description="新しいカテゴリーをデータベースに作成します。カテゴリー名を受け取ります。positionは自動採番されます。",
)
def create_category(
    category: schemas.CategoryCreate, db: Session = Depends(get_db)
) -> schemas.Category:
    """
    新しいカテゴリーを作成するAPIエンドポイント。
    """
    return crud.create_category(db=db, category=category)

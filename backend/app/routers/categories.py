from fastapi import APIRouter, Depends, HTTPException, status  # statusを追加
from sqlalchemy.orm import Session
from sqlalchemy.exc import IntegrityError  # IntegrityErrorをインポート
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
    response_model=schemas.CategoryWithSummary,  # レスポンスモデルを変更
    status_code=201,
    summary="新しいカテゴリーを作成",
    description="新しいカテゴリーをデータベースに作成します。カテゴリー名を受け取ります。positionは自動採番されます。",
)
def create_category(
    category: schemas.CategoryCreate, db: Session = Depends(get_db)
) -> schemas.CategoryWithSummary:  # 戻り値の型ヒントを変更
    """
    新しいカテゴリーを作成するAPIエンドポイント。
    """
    try:
        db_category = crud.create_category(db=db, category=category)
        # crudから返されたモデルをCategoryWithSummaryスキーマに変換して返す
        return schemas.CategoryWithSummary(
            id=db_category.id,
            name=db_category.name,
            created_at=db_category.created_at,
            updated_at=db_category.updated_at,
            position=db_category.position,
            total_elapsed_time=0.0,
            total_task_count=0,
            completed_task_count=0,
            tasks=[],
        )
    except IntegrityError:
        db.rollback()  # エラーが発生した場合はロールバック
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="A category with this name already exists.",
        )

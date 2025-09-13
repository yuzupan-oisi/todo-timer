from sqlalchemy.orm import Session
from app import crud, models, schemas
from app.database import Base, engine
import pytest

# テスト用のデータベースをセットアップ
@pytest.fixture(name="db_session")
def db_session_fixture():
    Base.metadata.create_all(bind=engine)
    db = Session(bind=engine)
    try:
        yield db
    finally:
        db.close()
        Base.metadata.drop_all(bind=engine)

def test_get_categories_no_data(db_session: Session):
    """
    カテゴリーが一つも存在しない場合に空のリストが返されることをテスト
    """
    categories = crud.get_categories(db_session)
    assert categories == []

def test_get_categories_with_data(db_session: Session):
    """
    複数のカテゴリーが存在する場合に正しく取得できることをテスト
    """
    category1 = models.Category(name="仕事")
    category2 = models.Category(name="プライベート")
    db_session.add(category1)
    db_session.add(category2)
    db_session.commit()
    db_session.refresh(category1)
    db_session.refresh(category2)

    categories = crud.get_categories(db_session)
    assert len(categories) == 2
    assert categories[0].name == "仕事"
    assert categories[1].name == "プライベート"

def test_get_tasks_no_data(db_session: Session):
    """
    タスクが一つも存在しない場合に空のリストが返されることをテスト
    """
    tasks = crud.get_tasks(db_session)
    assert tasks == []

def test_get_tasks_with_data(db_session: Session):
    """
    複数のタスクが存在する場合に正しく取得できることをテスト
    """
    # タスクモデルの定義が必要だが、ここでは仮に既存のTaskモデルを使用
    # 実際には、テストデータとして適切なTaskモデルのインスタンスを作成する
    task1 = models.Task(title="API設計", description="タスク一覧取得APIの設計を行う")
    task2 = models.Task(title="テストコード実装", description="テストコードを実装する")
    db_session.add(task1)
    db_session.add(task2)
    db_session.commit()
    db_session.refresh(task1)
    db_session.refresh(task2)

    tasks = crud.get_tasks(db_session)
    assert len(tasks) == 2
    assert tasks[0].title == "API設計"
    assert tasks[1].title == "テストコード実装"

from sqlalchemy.orm import Session
from app import crud, schemas


def test_create_category(db_session: Session):
    """
    GIVEN: カテゴリー作成用のデータ
    WHEN: crud.create_category を呼び出す
    THEN: 新しいカテゴリーが作成され、DBに保存される
    """
    category_in = schemas.CategoryCreate(name="Test Category", position=1.0)
    db_category = crud.create_category(db_session, category=category_in)
    assert db_category.name == "Test Category"
    assert db_category.position == 1.0
    assert db_category.id is not None


def test_get_categories_with_summary(db_session: Session):
    """
    GIVEN: カテゴリー、タスク、タイムログがDBに存在する
    WHEN: crud.get_categories_with_summary を呼び出す
    THEN: 集計情報を含むカテゴリーデータが返される
    """
    # このテストは、crud.get_categories_with_summary が実装されていないため、
    # AttributeErrorで失敗することを期待しています。
    
    # GIVEN: データセットアップは最小限に留める
    # (実際のロジックは最小実装フェーズで作成するため)

    # WHEN
    categories = crud.get_categories_with_summary(db_session)

    # THEN
    # 最小実装前なので、アサーションは失敗するか、そもそもここまで到達しない
    assert categories is not None


def test_create_task(db_session: Session):
    """
    GIVEN: タスク作成用のデータ
    WHEN: crud.create_task を呼び出す
    THEN: 新しいタスクが作成され、DBに保存される
    """
    category = crud.create_category(
        db_session, schemas.CategoryCreate(name="Test Category", position=1.0)
    )
    task_in = schemas.TaskCreate(
        title="Test Task", position=1.0, category_id=category.id
    )
    db_task = crud.create_task(db_session, task=task_in)
    assert db_task.title == "Test Task"
    assert db_task.position == 1.0
    assert db_task.category_id == category.id
    assert db_task.id is not None


def test_get_tasks(db_session: Session):
    """
    GIVEN: 2つのタスクがDBに存在する
    WHEN: crud.get_tasks を呼び出す
    THEN: 2つのタスクがリストで返される
    """
    category = crud.create_category(
        db_session, schemas.CategoryCreate(name="Test Category", position=1.0)
    )
    crud.create_task(
        db_session,
        schemas.TaskCreate(title="Task 1", position=1.0, category_id=category.id),
    )
    crud.create_task(
        db_session,
        schemas.TaskCreate(title="Task 2", position=2.0, category_id=category.id),
    )

    tasks = crud.get_tasks(db_session)
    assert len(tasks) == 2
    assert tasks[0].title == "Task 1"
    assert tasks[1].title == "Task 2"

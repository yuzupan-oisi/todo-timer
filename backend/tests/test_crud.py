from sqlalchemy.orm import Session
from app import crud, schemas
from datetime import datetime, timedelta
from app.models import TaskStatus, TimeLog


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
    # GIVEN: データセットアップ
    category_a = crud.create_category(
        db_session, schemas.CategoryCreate(name="Category A", position=1.0)
    )
    task_a1 = crud.create_task(
        db_session,
        schemas.TaskCreate(title="Task A1", position=1.0, category_id=category_a.id),
    )
    task_a1.status = TaskStatus.completed
    db_session.add(task_a1)  # status変更をコミット
    db_session.commit()

    # タイムログ (合計3600秒 = 60分)
    db_session.add(
        TimeLog(
            task_id=task_a1.id,
            start_time=datetime.now() - timedelta(minutes=30),
            end_time=datetime.now(),
        )
    )
    db_session.commit()

    # WHEN
    categories = crud.get_categories_with_summary(db_session)

    # THEN
    assert len(categories) == 1
    assert categories[0].name == "Category A"
    assert categories[0].total_task_count == 1
    assert categories[0].completed_task_count == 1
    assert categories[0].total_elapsed_time == 1800  # 30分 = 1800秒
    assert len(categories[0].tasks) == 1
    assert categories[0].tasks[0].title == "Task A1"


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

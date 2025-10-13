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
    GIVEN: カテゴリー、タスク（todo, completed, trash）、タイムログがDBに存在する
    WHEN: crud.get_categories_with_summary を呼び出す
    THEN: 集計情報（total, untrashed, completed）を含むカテゴリーデータが正しく返される
    """
    # GIVEN: データセットアップ
    category_a = crud.create_category(
        db_session, schemas.CategoryCreate(name="Category A")
    )

    # 1. 完了タスク (タイムログあり)
    task_a1 = crud.create_task(
        db_session,
        schemas.TaskCreate(title="Task A1 (Completed)", category_id=category_a.id),
    )
    task_a1.status = TaskStatus.completed
    db_session.add(
        TimeLog(
            task_id=task_a1.id,
            start_time=datetime.now() - timedelta(seconds=1800),  # 30分
            end_time=datetime.now(),
            duration_seconds=1800,
        )
    )

    # 2. 未完了タスク
    crud.create_task(
        db_session,
        schemas.TaskCreate(title="Task A2 (Todo)", category_id=category_a.id),
    )

    # 3. ゴミ箱タスク
    task_a3 = crud.create_task(
        db_session,
        schemas.TaskCreate(title="Task A3 (Trash)", category_id=category_a.id),
    )
    task_a3.status = TaskStatus.trash

    db_session.commit()

    # WHEN
    categories = crud.get_categories_with_summary(db_session)

    # THEN
    assert len(categories) == 1
    cat_summary = categories[0]

    assert cat_summary.name == "Category A"
    # total_task_count は全てのタスク（3つ）をカウントする
    assert cat_summary.total_task_count == 3
    # untrashed_task_count はゴミ箱以外のタスク（2つ）をカウントする
    assert cat_summary.untrashed_task_count == 2
    # completed_task_count は完了タスク（1つ）をカウントする
    assert cat_summary.completed_task_count == 1
    # 経過時間は task_a1 のものだけ（1800秒）
    assert (
        cat_summary.total_elapsed_time > 1799 and cat_summary.total_elapsed_time < 1801
    )
    assert len(cat_summary.tasks) == 1
    assert cat_summary.tasks[0].title == "Task A2 (Todo)"
    assert len(cat_summary.completed_tasks) == 1
    assert cat_summary.completed_tasks[0].title == "Task A1 (Completed)"
    assert len(cat_summary.trash_tasks) == 1
    assert cat_summary.trash_tasks[0].title == "Task A3 (Trash)"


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

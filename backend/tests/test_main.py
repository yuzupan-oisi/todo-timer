from fastapi.testclient import TestClient
from sqlalchemy.orm import Session
from app import crud, schemas
from app.models import TaskStatus, TimeLog
from datetime import datetime, timedelta


def test_read_categories_with_summary(client: TestClient, db_session: Session):
    """
    GIVEN: 複数のカテゴリー、タスク、タイムログがDBに存在する
    WHEN: GET /api/categories を呼び出す
    THEN: ステータスコード200と、集計情報を含むカテゴリーのリストが返される
    """
    # GIVEN
    # カテゴリーA: タスク2つ (完了1, 未完了1), タイムログ合計60分
    category_a = crud.create_category(
        db_session, schemas.CategoryCreate(name="Category A", position=1.0)
    )
    task_a1 = crud.create_task(
        db_session,
        schemas.TaskCreate(title="Task A1", position=1.0, category_id=category_a.id),
    )
    task_a1.status = TaskStatus.completed
    db_session.add(task_a1)
    db_session.commit()

    task_a2 = crud.create_task(
        db_session,
        schemas.TaskCreate(title="Task A2", position=2.0, category_id=category_a.id),
    )
    db_session.add(task_a2)
    db_session.commit()

    # タイムログ (合計3600秒 = 60分)
    # task_a1 に30分
    db_session.add(
        TimeLog(
            task_id=task_a1.id,
            start_time=datetime.now() - timedelta(minutes=30),
            end_time=datetime.now(),
        )
    )
    # task_a2 に30分
    db_session.add(
        TimeLog(
            task_id=task_a2.id,
            start_time=datetime.now() - timedelta(minutes=30),
            end_time=datetime.now(),
        )
    )
    db_session.commit()

    # カテゴリーB: タスク1つ (未完了), タイムログなし
    category_b = crud.create_category(
        db_session, schemas.CategoryCreate(name="Category B", position=2.0)
    )
    crud.create_task(
        db_session,
        schemas.TaskCreate(title="Task B1", position=1.0, category_id=category_b.id),
    )
    db_session.commit()

    # WHEN
    response = client.get("/api/categories")

    # THEN
    assert response.status_code == 200
    data = response.json()
    assert len(data) == 2

    # カテゴリーAの検証
    assert data[0]["name"] == "Category A"
    assert data[0]["total_task_count"] == 2
    assert data[0]["completed_task_count"] == 1
    # タイムログは合計60分 = 3600秒
    assert data[0]["total_elapsed_time"] == 3600
    assert len(data[0]["tasks"]) == 2
    assert data[0]["tasks"][0]["title"] == "Task A1"
    assert data[0]["tasks"][1]["title"] == "Task A2"

    # カテゴリーBの検証
    assert data[1]["name"] == "Category B"
    assert data[1]["total_task_count"] == 1
    assert data[1]["completed_task_count"] == 0
    assert data[1]["total_elapsed_time"] == 0
    assert len(data[1]["tasks"]) == 1
    assert data[1]["tasks"][0]["title"] == "Task B1"


def test_read_categories_empty(client: TestClient, db_session: Session):
    """
    GIVEN: DBにデータが何もない
    WHEN: GET /api/categories を呼び出す
    THEN: ステータスコード200と、空のリストが返される
    """
    # GIVEN (No data)

    # WHEN
    response = client.get("/api/categories")

    # THEN
    assert response.status_code == 200
    data = response.json()
    assert data == []


def test_read_categories_with_no_tasks(client: TestClient, db_session: Session):
    """
    GIVEN: タスクが存在しないカテゴリーがある
    WHEN: GET /api/categories を呼び出す
    THEN: タスクのないカテゴリーの集計情報が0で返される
    """
    # GIVEN
    crud.create_category(
        db_session, schemas.CategoryCreate(name="Category C", position=1.0)
    )
    db_session.commit()

    # WHEN
    response = client.get("/api/categories")

    # THEN
    assert response.status_code == 200
    data = response.json()
    assert len(data) == 1
    assert data[0]["name"] == "Category C"
    assert data[0]["total_task_count"] == 0
    assert data[0]["completed_task_count"] == 0
    assert data[0]["total_elapsed_time"] == 0
    assert len(data[0]["tasks"]) == 0


# 既存の他のテストは変更しない


def test_read_tasks(client: TestClient, db_session: Session):
    """
    GIVEN: 2つのタスクがDBに存在する
    WHEN: GET /api/tasks を呼び出す
    THEN: ステータスコード200と、2つのタスクのリストが返される
    """
    # GIVEN
    category = crud.create_category(
        db_session, schemas.CategoryCreate(name="Test Category", position=1.0)
    )
    crud.create_task(
        db_session,
        schemas.TaskCreate(title="Task A", position=1.0, category_id=category.id),
    )
    crud.create_task(
        db_session,
        schemas.TaskCreate(title="Task B", position=2.0, category_id=category.id),
    )

    # WHEN
    response = client.get("/api/tasks")

    # THEN
    assert response.status_code == 200
    data = response.json()
    assert len(data) == 2
    assert data[0]["title"] == "Task A"
    assert data[1]["title"] == "Task B"


def test_create_task_success(client: TestClient, db_session: Session):
    """
    GIVEN: 有効なタイトルとカテゴリーIDを持つタスクデータ
    WHEN: POST /api/tasks を呼び出す
    THEN: ステータスコード201と、作成されたタスク情報が返される
    """
    # GIVEN
    category = crud.create_category(
        db_session, schemas.CategoryCreate(name="Test Category", position=1.0)
    )
    task_data = {"title": "New Task", "category_id": category.id}

    # WHEN
    response = client.post("/api/tasks", json=task_data)

    # THEN
    assert response.status_code == 201
    data = response.json()
    assert data["title"] == "New Task"
    assert data["category_id"] == category.id
    assert "id" in data
    assert "position" in data

    # DBに保存されていることを確認
    db_task = db_session.query(crud.models.Task).filter_by(id=data["id"]).first()
    assert db_task is not None
    assert db_task.title == "New Task"
    assert db_task.category_id == category.id


def test_create_category_success(client: TestClient, db_session: Session):
    """
    GIVEN: カテゴリー名を持つJSONデータ
    WHEN: POST /api/categories を呼び出す
    THEN: ステータスコード201と、作成されたカテゴリー情報が返される
    """
    # GIVEN
    category_data = {"name": "New Category"}

    # WHEN
    response = client.post("/api/categories", json=category_data)

    # THEN
    assert response.status_code == 201
    data = response.json()
    assert data["name"] == "New Category"
    assert "id" in data
    # positionが自動採番されていることを確認
    assert "position" in data

    # DBに保存されていることを確認
    db_category = (
        db_session.query(crud.models.Category).filter_by(id=data["id"]).first()
    )
    assert db_category is not None
    assert db_category.name == "New Category"


def test_create_category_validation_error(client: TestClient, db_session: Session):
    """
    GIVEN: 空のカテゴリー名を持つJSONデータ
    WHEN: POST /api/categories を呼び出す
    THEN: ステータスコード422が返される
    """
    # GIVEN
    category_data = {"name": ""}

    # WHEN
    response = client.post("/api/categories", json=category_data)

    # THEN
    assert response.status_code == 422


def test_create_task_with_nonexistent_category(client: TestClient, db_session: Session):
    """
    GIVEN: 存在しないカテゴリーIDを持つタスクデータ
    WHEN: POST /api/tasks を呼び出す
    THEN: ステータスコード422と、適切なエラーレスポンスが返される
    """
    # GIVEN
    task_data = {"title": "A Task", "category_id": 999}

    # WHEN
    response = client.post("/api/tasks", json=task_data)

    # THEN
    assert response.status_code == 422
    json_response = response.json()
    assert json_response["code"] == "INPUT_VALIDATION_ERROR"
    assert json_response["message"] == "指定されたカテゴリIDは存在しません。"
    assert any("category_id" in detail["field"] for detail in json_response["details"])


def test_create_task_validation_error(client: TestClient, db_session: Session):
    """
    GIVEN: 空のタイトルを持つタスクデータ
    WHEN: POST /api/tasks を呼び出す
    THEN: ステータスコード422が返される
    """
    # GIVEN
    category = crud.create_category(
        db_session, schemas.CategoryCreate(name="Test Category", position=1.0)
    )
    task_data = {"title": "", "category_id": category.id}

    # WHEN
    response = client.post("/api/tasks", json=task_data)

    # THEN
    assert response.status_code == 422


def test_complete_task_success(client: TestClient, db_session: Session):
    """
    GIVEN: DBに存在する未完了のタスク
    WHEN: PATCH /api/tasks/{task_id}/complete を呼び出す
    THEN: ステータスコード200と、statusがcompletedに変更されたタスクが返される
    """
    # GIVEN
    category = crud.create_category(
        db_session, schemas.CategoryCreate(name="Test Category", position=1.0)
    )
    task = crud.create_task(
        db_session,
        schemas.TaskCreate(title="Test Task", position=1.0, category_id=category.id),
    )
    assert task.status == TaskStatus.todo
    assert task.completed_at is None

    # WHEN
    response = client.patch(f"/api/tasks/{task.id}/complete")

    # THEN
    assert response.status_code == 200
    data = response.json()
    assert data["id"] == task.id
    assert data["status"] == "completed"
    assert data["completed_at"] is not None

    # DBの状態も確認
    db_session.refresh(task)
    assert task.status == TaskStatus.completed
    assert task.completed_at is not None


def test_trash_task_success(client: TestClient, db_session: Session):
    """
    GIVEN: DBに存在するタスク
    WHEN: PATCH /api/tasks/{task_id}/trash を呼び出す
    THEN: ステータスコード200と、statusがtrashに変更されたタスクが返される
    """
    # GIVEN
    category = crud.create_category(
        db_session, schemas.CategoryCreate(name="Test Category", position=1.0)
    )
    task = crud.create_task(
        db_session,
        schemas.TaskCreate(title="Test Task", position=1.0, category_id=category.id),
    )
    assert task.status == TaskStatus.todo

    # WHEN
    response = client.patch(f"/api/tasks/{task.id}/trash")

    # THEN
    assert response.status_code == 200
    data = response.json()
    assert data["id"] == task.id
    assert data["status"] == "trash"

    # DBの状態も確認
    db_session.refresh(task)
    assert task.status == TaskStatus.trash


def test_restore_task_success(client: TestClient, db_session: Session):
    """
    GIVEN: DBに存在する完了済みのタスク
    WHEN: PATCH /api/tasks/{task_id}/restore を呼び出す
    THEN: ステータスコード200と、statusがtodoに、completed_atがnullに変更されたタスクが返される
    """
    # GIVEN
    category = crud.create_category(
        db_session, schemas.CategoryCreate(name="Test Category", position=1.0)
    )
    task = crud.create_task(
        db_session,
        schemas.TaskCreate(title="Test Task", position=1.0, category_id=category.id),
    )
    task.status = TaskStatus.completed
    task.completed_at = datetime.now()
    db_session.commit()
    db_session.refresh(task)
    assert task.status == TaskStatus.completed
    assert task.completed_at is not None

    # WHEN
    response = client.patch(f"/api/tasks/{task.id}/restore")

    # THEN
    assert response.status_code == 200
    data = response.json()
    assert data["id"] == task.id
    assert data["status"] == "todo"
    assert data["completed_at"] is None

    # DBの状態も確認
    db_session.refresh(task)
    assert task.status == TaskStatus.todo
    assert task.completed_at is None


def test_change_status_not_found(client: TestClient, db_session: Session):
    """
    GIVEN: 存在しないタスクID
    WHEN: complete, trash, restore のいずれかのAPIを呼び出す
    THEN: ステータスコード404が返される
    """
    # GIVEN
    invalid_task_id = 999

    # WHEN & THEN
    response_complete = client.patch(f"/api/tasks/{invalid_task_id}/complete")
    assert response_complete.status_code == 404

    response_trash = client.patch(f"/api/tasks/{invalid_task_id}/trash")
    assert response_trash.status_code == 404

    response_restore = client.patch(f"/api/tasks/{invalid_task_id}/restore")
    assert response_restore.status_code == 404

from fastapi.testclient import TestClient
from sqlalchemy.orm import Session
from app import crud, schemas


def test_read_categories(client: TestClient, db_session: Session):
    """
    GIVEN: 1つのカテゴリーと、そのカテゴリーに属する2つのタスクがDBに存在する
    WHEN: GET /api/categories を呼び出す
    THEN: ステータスコード200と、タスクを含むカテゴリーのリストが返される
    """
    # GIVEN
    category1 = crud.create_category(
        db_session, schemas.CategoryCreate(name="Category 1", position=1.0)
    )
    crud.create_task(
        db_session,
        schemas.TaskCreate(
            title="Task 1", position=1.0, category_id=category1.id, status="todo"
        ),
    )
    crud.create_task(
        db_session,
        schemas.TaskCreate(
            title="Task 2", position=2.0, category_id=category1.id, status="todo"
        ),
    )
    crud.create_category(
        db_session, schemas.CategoryCreate(name="Category 2", position=2.0)
    )

    # WHEN
    response = client.get("/api/categories")

    # THEN
    assert response.status_code == 200
    data = response.json()
    assert len(data) == 2
    assert data[0]["name"] == "Category 1"
    assert data[0]["position"] == 1.0
    assert len(data[0]["tasks"]) == 2
    assert data[0]["tasks"][0]["title"] == "Task 1"
    assert data[1]["name"] == "Category 2"
    assert len(data[1]["tasks"]) == 0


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
        schemas.TaskCreate(title="Task A", position=1.0, category_id=category.id, status="todo"),
    )
    crud.create_task(
        db_session,
        schemas.TaskCreate(title="Task B", position=2.0, category_id=category.id, status="todo"),
    )

    # WHEN
    response = client.get("/api/tasks")

    # THEN
    assert response.status_code == 200
    data = response.json()
    assert len(data) == 2
    assert data[0]["title"] == "Task A"
    assert data[0]["position"] == 1.0
    assert data[1]["title"] == "Task B"


def test_create_task(client: TestClient, db_session: Session):
    """
    GIVEN: タスク作成用のJSONデータ
    WHEN: POST /api/tasks を呼び出す
    THEN: ステータスコード201と、作成されたタスクの情報が返される
    """
    # GIVEN
    category = crud.create_category(
        db_session, schemas.CategoryCreate(name="Test Category", position=1.0)
    )
    task_data = {
        "title": "New Task",
        "position": 1.0,
        "category_id": category.id,
        "status": "todo",
    }

    # WHEN
    response = client.post("/api/tasks", json=task_data)

    # THEN
    assert response.status_code == 201
    data = response.json()
    assert data["title"] == "New Task"
    assert "id" in data
    assert data["category_id"] == category.id

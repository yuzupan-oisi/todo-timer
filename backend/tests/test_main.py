from fastapi.testclient import TestClient
from sqlalchemy.orm import Session
from app import models

def test_get_categories_with_data(client: TestClient, db_session: Session):
    """
    Scenario: カテゴリー一覧取得 (データあり)
    """
    # Arrange
    category1 = models.Category(name="仕事")
    category2 = models.Category(name="プライベート")
    db_session.add(category1)
    db_session.add(category2)
    db_session.commit()
    db_session.refresh(category1)
    db_session.refresh(category2)

    # Act
    response = client.get("/api/categories")

    # Assert
    assert response.status_code == 200
    data = response.json()
    assert len(data) == 2
    assert data[0]["name"] == "仕事"
    assert data[1]["name"] == "プライベート"

def test_get_categories_no_data(client: TestClient, db_session: Session):
    """
    Scenario: カテゴリーが存在しない場合
    """
    # Arrange: データベースにカテゴリーがないことを確認 (fixtureでクリーンアップされるため不要)

    # Act
    response = client.get("/api/categories")

    # Assert
    assert response.status_code == 200
    data = response.json()
    assert data == []

def test_get_tasks_with_data(client: TestClient, db_session: Session):
    """
    Scenario: タスク一覧取得 (データあり)
    """
    # Arrange
    task1 = models.Task(title="API設計", description="タスク一覧取得APIの設計を行う")
    task2 = models.Task(title="テストコード実装", description="テストコードを実装する")
    db_session.add(task1)
    db_session.add(task2)
    db_session.commit()
    db_session.refresh(task1)
    db_session.refresh(task2)

    # Act
    response = client.get("/api/tasks")

    # Assert
    assert response.status_code == 200
    data = response.json()
    assert len(data) == 2
    assert data[0]["title"] == "API設計"
    assert data[1]["title"] == "テストコード実装"

def test_get_tasks_no_data(client: TestClient, db_session: Session):
    """
    Scenario: タスクが存在しない場合
    """
    # Arrange: データベースにタスクがないことを確認 (fixtureでクリーンアップされるため不要)

    # Act
    response = client.get("/api/tasks")

    # Assert
    assert response.status_code == 200
    data = response.json()
    assert data == []
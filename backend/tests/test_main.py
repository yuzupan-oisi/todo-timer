from fastapi.testclient import TestClient
from sqlalchemy.orm import Session
from app import models

# Note: The 'client' and 'db_session' fixtures are provided by conftest.py

def test_create_task_success_full(client: TestClient, db_session: Session):
    """
    Scenario 1: Successful task creation with title and description.
    """
    # Arrange
    task_data = {"title": "Test Task 1", "description": "This is a test description."}

    # Act
    response = client.post("/api/tasks", json=task_data)

    # Assert
    assert response.status_code == 201
    data = response.json()
    assert data["title"] == task_data["title"]
    assert data["description"] == task_data["description"]
    assert "id" in data
    
    # Assert database
    db_task = db_session.query(models.Task).filter_by(id=data["id"]).first()
    assert db_task is not None
    assert db_task.title == task_data["title"]
    assert db_task.description == task_data["description"]


def test_create_task_success_title_only(client: TestClient, db_session: Session):
    """
    Scenario 2: Successful task creation with title only.
    """
    # Arrange
    task_data = {"title": "Test Task 2"}

    # Act
    response = client.post("/api/tasks", json=task_data)

    # Assert
    assert response.status_code == 201
    data = response.json()
    assert data["title"] == task_data["title"]
    assert data["description"] is None
    assert "id" in data

    # Assert database
    db_task = db_session.query(models.Task).filter_by(id=data["id"]).first()
    assert db_task is not None


def test_create_task_fail_missing_title(client: TestClient):
    """
    Scenario 3: Failed task creation due to missing title.
    """
    # Arrange
    task_data = {"description": "This will fail"}

    # Act
    response = client.post("/api/tasks", json=task_data)

    # Assert
    assert response.status_code == 422


def test_create_task_fail_invalid_type(client: TestClient):
    """
    Scenario 4: Failed task creation due to invalid data type for title.
    """
    # Arrange
    task_data = {"title": 12345}

    # Act
    response = client.post("/api/tasks", json=task_data)

    # Assert
    assert response.status_code == 422

def test_create_task_fail_empty_title(client: TestClient):
    """
    Scenario 5: Failed task creation due to empty string title.
    """
    # Arrange
    task_data = {"title": ""}

    # Act
    response = client.post("/api/tasks", json=task_data)

    # Assert
    # Assuming a validator will be added to check for empty strings.
    # Pydantic's default behavior might allow this, but the test defines the desired state.
    assert response.status_code == 422

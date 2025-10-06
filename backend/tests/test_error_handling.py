import pytest
from fastapi.testclient import TestClient
from sqlalchemy.orm import Session
from unittest.mock import patch

from app import crud, schemas

# --- Test Cases from Test Design ---


# 3.1. Common Error Handling

# TC-COM-001 is about invalid JSON, which is handled by FastAPI by default.
# A specific test is not implemented here as it's a framework feature.


@patch("app.crud.create_category")
def test_tc_com_002_internal_server_error(mock_create_category, client: TestClient):
    """TC-COM-002: 予期せぬサーバーエラーハンドラのテスト"""
    # Arrange: crud関数が予期せぬExceptionを発生させるようにモック
    mock_create_category.side_effect = Exception("Database connection error")

    # Act: APIを呼び出す
    response = client.post("/api/categories", json={"name": "test category"})

    # Assert: 500エラーと期待したレスポンスボディが返されることを確認
    assert response.status_code == 500
    json_response = response.json()
    assert json_response["code"] == "INTERNAL_SERVER_ERROR"
    assert json_response["message"] == "サーバー内部でエラーが発生しました。"


# 3.2. Category Creation API (`POST /categories/`)


def test_tc_cat_002_create_category_empty_name(client: TestClient):
    """TC-CAT-002: カテゴリ作成時のバリデーションエラー（nameが空）"""
    response = client.post("/api/categories", json={"name": ""})
    assert response.status_code == 422
    json_response = response.json()
    assert json_response["code"] == "INPUT_VALIDATION_ERROR"
    # 'details'に適切なエラー情報が含まれていることを確認
    assert any("name" in detail["field"] for detail in json_response["details"])


def test_tc_cat_003_create_category_long_name(client: TestClient):
    """TC-CAT-003: カテゴリ作成時のバリデーションエラー（nameが長すぎる）"""
    long_name = "a" * 256
    response = client.post("/api/categories", json={"name": long_name})
    assert response.status_code == 422
    json_response = response.json()
    assert json_response["code"] == "INPUT_VALIDATION_ERROR"
    assert any("name" in detail["field"] for detail in json_response["details"])


def test_tc_cat_004_create_category_duplicate_name(
    client: TestClient, db_session: Session
):
    """TC-CAT-004: カテゴリ作成時の重複エラー"""
    # Arrange: 既存のカテゴリを作成
    category_name = "既存カテゴリ"
    crud.create_category(db_session, schemas.CategoryCreate(name=category_name))

    # Act: 同じ名前でカテゴリを作成しようとする
    response = client.post("/api/categories", json={"name": category_name})

    # Assert: 409エラーと期待したレスポンスボディが返されることを確認
    assert response.status_code == 409
    json_response = response.json()
    assert json_response["code"] == "RESOURCE_CONFLICT"
    assert json_response["message"] == "同じ名前のカテゴリが既に存在します。"


# 3.3. Task Creation API (`POST /tasks/`)


def test_tc_tsk_002_create_task_empty_title(client: TestClient, db_session: Session):
    """TC-TSK-002: タスク作成時のバリデーションエラー（titleが空）"""
    # Arrange: テスト用のカテゴリを作成
    category = crud.create_category(db_session, schemas.CategoryCreate(name="test cat"))

    # Act
    response = client.post(
        "/api/tasks", json={"title": "", "category_id": category.id}
    )

    # Assert
    assert response.status_code == 422
    json_response = response.json()
    assert json_response["code"] == "INPUT_VALIDATION_ERROR"
    assert any("title" in detail["field"] for detail in json_response["details"])


def test_tc_tsk_003_create_task_long_title(client: TestClient, db_session: Session):
    """TC-TSK-003: タスク作成時のバリデーションエラー（titleが長すぎる）"""
    category = crud.create_category(db_session, schemas.CategoryCreate(name="test cat"))
    long_title = "a" * 256

    response = client.post(
        "/api/tasks", json={"title": long_title, "category_id": category.id}
    )

    assert response.status_code == 422
    json_response = response.json()
    assert json_response["code"] == "INPUT_VALIDATION_ERROR"
    assert any("title" in detail["field"] for detail in json_response["details"])


def test_tc_tsk_004_create_task_nonexistent_category_id(client: TestClient):
    """TC-TSK-004: タスク作成時に存在しないcategory_idを指定"""
    # Arrange: 存在しないIDを定義
    non_existent_category_id = 9999

    # Act
    response = client.post(
        "/api/tasks",
        json={"title": "New Task", "category_id": non_existent_category_id},
    )

    # Assert
    assert response.status_code == 422
    json_response = response.json()
    assert json_response["code"] == "INPUT_VALIDATION_ERROR"
    assert json_response["message"] == "指定されたカテゴリは有効ではありません。"
    assert any(
        "category_id" in detail["field"] for detail in json_response["details"]
    )

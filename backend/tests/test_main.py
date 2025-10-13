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
            duration_seconds=1800,
        )
    )
    # task_a2 に30分
    db_session.add(
        TimeLog(
            task_id=task_a2.id,
            start_time=datetime.now() - timedelta(minutes=30),
            end_time=datetime.now(),
            duration_seconds=1800,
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
    assert len(data[0]["tasks"]) == 1
    assert data[0]["tasks"][0]["title"] == "Task A2"
    assert len(data[0]["completed_tasks"]) == 1
    assert data[0]["completed_tasks"][0]["title"] == "Task A1"
    assert len(data[0]["trash_tasks"]) == 0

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


def test_complete_task_success(
    client: TestClient, db_session: Session, test_task_for_status_change: dict
):
    """
    GIVEN: DBに存在する未完了のタスク
    WHEN: PATCH /api/tasks/{task_id}/complete を呼び出す
    THEN: ステータスコード200と、statusがcompletedに変更されたタスクが返される
    """
    # GIVEN
    task = test_task_for_status_change["todo"]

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


def test_trash_task_success(
    client: TestClient, db_session: Session, test_task_for_status_change: dict
):
    """
    GIVEN: DBに存在するタスク
    WHEN: PATCH /api/tasks/{task_id}/trash を呼び出す
    THEN: ステータスコード200と、statusがtrashに変更されたタスクが返される
    """
    # GIVEN
    task = test_task_for_status_change["todo"]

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


def test_restore_task_from_completed(
    client: TestClient, db_session: Session, test_task_for_status_change: dict
):
    """
    GIVEN: DBに存在する完了済みのタスク
    WHEN: PATCH /api/tasks/{task_id}/restore を呼び出す
    THEN: ステータスコード200と、statusがtodoに、completed_atがnullに変更されたタスクが返される
    """
    # GIVEN
    task = test_task_for_status_change["completed"]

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


def test_restore_task_from_trash(
    client: TestClient, db_session: Session, test_task_for_status_change: dict
):
    """
    GIVEN: DBに存在するゴミ箱状態のタスク
    WHEN: PATCH /api/tasks/{task_id}/restore を呼び出す
    THEN: ステータスコード200と、statusがtodoに変更されたタスクが返される
    """
    # GIVEN
    task = test_task_for_status_change["trash"]

    # WHEN
    response = client.patch(f"/api/tasks/{task.id}/restore")

    # THEN
    assert response.status_code == 200
    data = response.json()
    assert data["id"] == task.id
    assert data["status"] == "todo"

    # DBの状態も確認
    db_session.refresh(task)
    assert task.status == TaskStatus.todo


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

# --- Timer API Tests ---

from freezegun import freeze_time


@freeze_time("2023-01-01 12:00:00")
def test_start_new_task(client: TestClient, db_session: Session, test_timer_data: dict):
    """
    GIVEN: ステータスが`todo`のタスクが1件存在する。
    WHEN: 対象タスクの`/start`エンドポイントにリクエストを送信する。
    THEN: 200 OK, status->doing, 新しいtime_logが作成される。
    """
    # GIVEN
    task = test_timer_data["todo"]

    # WHEN
    response = client.patch(f"/api/tasks/{task.id}/start")

    # THEN
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "doing"

    db_session.refresh(task)
    assert task.status == TaskStatus.doing

    time_log = (
        db_session.query(TimeLog).filter_by(task_id=task.id).order_by(TimeLog.id.desc()).first()
    )
    assert time_log is not None
    assert time_log.start_time == datetime(2023, 1, 1, 12, 0, 0)
    assert time_log.end_time is None
    assert time_log.duration_seconds == 0


@freeze_time("2023-01-01 13:00:00")
def test_start_task_while_another_is_doing(
    client: TestClient, db_session: Session, test_timer_data: dict
):
    """
    GIVEN: 実行中(`doing`)のタスクAと、未着手(`todo`)のタスクBが存在する。
    WHEN: タスクBの`/start`をリクエストする。
    THEN: 200 OK, タスクAは`paused`になりタイムログが更新される。タスクBは`doing`になり新しいタイムログが作成される。
    """
    # GIVEN
    task_a = test_timer_data["doing"]
    task_b = test_timer_data["todo"]
    time_log_a_before = test_timer_data["time_log_doing"]
    # task_aの開始時刻を12:50:00に設定 (10分経過)
    time_log_a_before.start_time = datetime(2023, 1, 1, 12, 50, 0)
    db_session.commit()

    # WHEN
    response = client.patch(f"/api/tasks/{task_b.id}/start")

    # THEN
    assert response.status_code == 200

    # タスクAの検証
    db_session.refresh(task_a)
    assert task_a.status == TaskStatus.paused
    db_session.refresh(time_log_a_before)
    assert time_log_a_before.end_time == datetime(2023, 1, 1, 13, 0, 0)
    assert time_log_a_before.duration_seconds == 600  # 10分 = 600秒

    # タスクBの検証
    db_session.refresh(task_b)
    assert task_b.status == TaskStatus.doing
    time_log_b = (
        db_session.query(TimeLog).filter_by(task_id=task_b.id).one_or_none()
    )
    assert time_log_b is not None
    assert time_log_b.start_time == datetime(2023, 1, 1, 13, 0, 0)
    assert time_log_b.end_time is None
    assert time_log_b.duration_seconds == 0


def test_start_completed_task(client: TestClient, db_session: Session, test_timer_data: dict):
    """
    GIVEN: ステータスが`completed`のタスクが存在する。
    WHEN: 対象タスクの`/start`エンドポイントにリクエストを送信する。
    THEN: 400 Bad Request.
    """
    # GIVEN
    task = test_timer_data["completed"]

    # WHEN
    response = client.patch(f"/api/tasks/{task.id}/start")

    # THEN
    assert response.status_code == 409


@freeze_time("2023-01-01 12:15:00")
def test_stop_doing_task(client: TestClient, db_session: Session, test_timer_data: dict):
    """
    GIVEN: ステータスが`doing`のタスクが存在する。
    WHEN: 対象タスクの`/stop`エンドポイントにリクエストを送信する。
    THEN: 200 OK, status->paused, time_logが更新される。
    """
    # GIVEN
    task = test_timer_data["doing"]
    time_log = test_timer_data["time_log_doing"]
    # 開始時刻を15分前に設定
    time_log.start_time = datetime(2023, 1, 1, 12, 0, 0)
    db_session.commit()

    # WHEN
    response = client.patch(f"/api/tasks/{task.id}/stop")

    # THEN
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "paused"

    db_session.refresh(task)
    assert task.status == TaskStatus.paused

    db_session.refresh(time_log)
    assert time_log.end_time == datetime(2023, 1, 1, 12, 15, 0)
    assert time_log.duration_seconds == 900  # 15分


def test_stop_todo_task(client: TestClient, db_session: Session, test_timer_data: dict):
    """
    GIVEN: ステータスが`todo`のタスクが存在する。
    WHEN: 対象タスクの`/stop`エンドポイントにリクエストを送信する。
    THEN: 400 Bad Request.
    """
    # GIVEN
    task = test_timer_data["todo"]

    # WHEN
    response = client.patch(f"/api/tasks/{task.id}/stop")

    # THEN
    assert response.status_code == 409


@freeze_time("2023-01-01 12:30:00")
def test_complete_doing_task(client: TestClient, db_session: Session, test_timer_data: dict):
    """
    GIVEN: ステータスが`doing`のタスクが存在する。
    WHEN: 対象タスクの`/complete`エンドポイントにリクエストを送信する。
    THEN: 200 OK, status->completed, completed_atが設定, time_logが更新される。
    """
    # GIVEN
    task = test_timer_data["doing"]
    time_log = test_timer_data["time_log_doing"]
    # 開始時刻を30分前に設定
    time_log.start_time = datetime(2023, 1, 1, 12, 0, 0)
    db_session.commit()

    # WHEN
    response = client.patch(f"/api/tasks/{task.id}/complete")

    # THEN
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "completed"
    assert data["completed_at"] == "2023-01-01T12:30:00"

    db_session.refresh(task)
    assert task.status == TaskStatus.completed
    assert task.completed_at == datetime(2023, 1, 1, 12, 30, 0)

    db_session.refresh(time_log)
    assert time_log.end_time == datetime(2023, 1, 1, 12, 30, 0)
    assert time_log.duration_seconds == 1800  # 30分


@freeze_time("2023-01-01 12:00:00")
def test_complete_todo_task(client: TestClient, db_session: Session, test_timer_data: dict):
    """
    GIVEN: ステータスが`todo`のタスクが存在する。
    WHEN: 対象タスクの`/complete`エンドポイントにリクエストを送信する。
    THEN: 200 OK, status->completed, completed_atが設定, time_logは変化なし。
    """
    # GIVEN
    task = test_timer_data["todo"]
    time_log_count_before = db_session.query(TimeLog).count()

    # WHEN
    response = client.patch(f"/api/tasks/{task.id}/complete")

    # THEN
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "completed"
    assert data["completed_at"] == "2023-01-01T12:00:00"

    db_session.refresh(task)
    assert task.status == TaskStatus.completed
    assert task.completed_at == datetime(2023, 1, 1, 12, 0, 0)

    time_log_count_after = db_session.query(TimeLog).count()
    assert time_log_count_after == time_log_count_before


def test_update_timelog_manually(client: TestClient, db_session: Session, test_timer_data: dict):
    """
    GIVEN: タイムログレコードが存在する。
    WHEN: `/api/timelogs/{id}` に有効なデータでPATCHリクエストを送信する。
    THEN: 200 OK, レコードが更新される。
    """
    # GIVEN
    time_log = test_timer_data["time_log_paused"]
    update_data = {"duration_seconds": 3661, "memo": "手動更新"}

    # WHEN
    response = client.patch(f"/api/timelogs/{time_log.id}", json=update_data)

    # THEN
    assert response.status_code == 200
    data = response.json()
    assert data["duration_seconds"] == 3661
    assert data["memo"] == "手動更新"
    assert data["entry_type"] == "manual"

    db_session.refresh(time_log)
    assert time_log.duration_seconds == 3661
    assert time_log.memo == "手動更新"
    assert time_log.entry_type == "manual"


def test_update_nonexistent_timelog(client: TestClient):
    """
    GIVEN: 存在しないタイムログID。
    WHEN: `/api/timelogs/{id}` にPATCHリクエストを送信する。
    THEN: 404 Not Found.
    """
    # GIVEN
    non_existent_id = 999
    update_data = {"duration_seconds": 100}

    # WHEN
    response = client.patch(f"/api/timelogs/{non_existent_id}", json=update_data)

    # THEN
    assert response.status_code == 404


def test_update_timelog_with_invalid_data(client: TestClient, db_session: Session, test_timer_data: dict):
    """
    GIVEN: タイムログレコードが存在する。
    WHEN: `/api/timelogs/{id}` に不正なデータ（負の秒数）でPATCHリクエストを送信する。
    THEN: 422 Unprocessable Entity.
    """
    # GIVEN
    time_log = test_timer_data["time_log_paused"]
    update_data = {"duration_seconds": -100}

    # WHEN
    response = client.patch(f"/api/timelogs/{time_log.id}", json=update_data)

    # THEN
    assert response.status_code == 422


def test_adjust_task_time_manually(client: TestClient, db_session: Session, test_timer_data: dict):
    """
    GIVEN: タスクが存在する。
    WHEN: `/api/tasks/{task_id}/adjust_time` に手動調整データを送信する。
    THEN: 200 OK, 新しい手動タイムログが作成され、タスクの合計経過時間が更新される。
    """
    # GIVEN
    task = test_timer_data["todo"]
    initial_elapsed_time = crud._convert_db_task_to_schema(task).elapsed_time
    adjustment_seconds = 3600  # 1時間

    # WHEN
    response = client.patch(
        f"/api/tasks/{task.id}/adjust_time",
        json={
            "duration_seconds_change": adjustment_seconds,
        },
    )

    # THEN
    assert response.status_code == 200
    data = response.json()
    assert data["id"] == task.id
    assert data["elapsed_time"] == initial_elapsed_time + adjustment_seconds

    # 新しいタイムログが作成されたことを確認
    new_time_log = (
        db_session.query(TimeLog)
        .filter_by(task_id=task.id, entry_type="manual")
        .order_by(TimeLog.id.desc())
        .first()
    )
    assert new_time_log is not None
    assert new_time_log.duration_seconds == adjustment_seconds
    assert new_time_log.start_time is None
    assert new_time_log.end_time is None

    # タスクの合計経過時間が正しく更新されていることを確認
    db_session.refresh(task)
    assert crud._convert_db_task_to_schema(task).elapsed_time == initial_elapsed_time + adjustment_seconds

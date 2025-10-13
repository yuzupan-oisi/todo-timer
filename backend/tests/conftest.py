import os
import time
import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine, text, event
from sqlalchemy.orm import sessionmaker, Session
from sqlalchemy.exc import OperationalError

from app.main import app
from app.database import Base
from app.dependencies import get_db

# Use environment variable for the test database URL
SQLALCHEMY_DATABASE_URL = os.getenv("TEST_DATABASE_URL")

# Retry connection to handle DB startup delay
MAX_RETRIES = 10
RETRY_DELAY = 2

for i in range(MAX_RETRIES):
    try:
        engine = create_engine(SQLALCHEMY_DATABASE_URL)
        with engine.connect() as connection:
            connection.execute(text("SELECT 1"))
        print("\nDatabase connection successful.")
        break
    except OperationalError as e:
        print(f"\nDatabase connection failed (attempt {i + 1}/{MAX_RETRIES}): {e}")
        if i < MAX_RETRIES - 1:
            print(f"Retrying in {RETRY_DELAY} seconds...")
            time.sleep(RETRY_DELAY)
        else:
            print("\nCould not connect to the database. Aborting tests.")
            raise

# Create a sessionmaker for the test database
TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)


@pytest.fixture(scope="session", autouse=True)
def setup_database():
    """
    テストセッションの開始時にテーブルをすべて作成し、終了時にすべて削除する。
    """
    Base.metadata.create_all(bind=engine)
    yield
    Base.metadata.drop_all(bind=engine)


@pytest.fixture(scope="function")
def db_session() -> Session:
    """
    各テスト関数に対して、ネストされたトランザクション内でDBセッションを提供する。
    テスト終了後、ルートとなるトランザクションをロールバックして変更を元に戻す。
    これにより、テスト対象コード内で commit() が呼ばれてもテスト間の独立性が保たれる。
    """
    connection = engine.connect()
    # (1) ルートとなるトランザクションを開始
    transaction = connection.begin()

    # bindするセッションを作成
    session = TestingSessionLocal(bind=connection)

    # (2) ネストされたトランザクション（SAVEPOINT）を開始
    # テストコード内のcommitはこのSAVEPOINTに対して行われる
    nested_transaction = connection.begin_nested()

    @event.listens_for(session, "after_transaction_end")
    def end_savepoint(session, transaction):
        """
        テスト対象コード内でcommit/rollbackされてSAVEPOINTが終わった場合に、
        新しいSAVEPOINTを開始し、テストが継続できるようにするリスナー。
        """
        nonlocal nested_transaction
        if not nested_transaction.is_active:
            nested_transaction = connection.begin_nested()

    try:
        yield session
    finally:
        session.close()
        # (3) ルートトランザクションをロールバック
        # これにより、SAVEPOINTでコミットされた内容も全て破棄される
        transaction.rollback()
        connection.close()


@pytest.fixture(scope="function")
def client(db_session):
    """
    各テスト関数に対して、TestClientインスタンスを提供する。
    APIがテスト用のDBセッション(db_session)を使うように依存性をオーバーライドする。
    """

    def override_get_db():
        return db_session

    app.dependency_overrides[get_db] = override_get_db
    with TestClient(app, raise_server_exceptions=False) as c:
        yield c


@pytest.fixture(scope="function")
def test_task_for_status_change(db_session: Session) -> dict:
    """
    ステータス変更テスト用のタスクをDBに作成し、その情報を辞書で返すフィクスチャ。
    'todo', 'completed', 'trash' の3つの状態のタスクを作成する。
    """
    from app import crud, schemas
    from app.models import TaskStatus
    from datetime import datetime

    category = crud.create_category(
        db_session, schemas.CategoryCreate(name="Test Category", position=1.0)
    )

    task_todo = crud.create_task(
        db_session,
        schemas.TaskCreate(title="Task Todo", position=1.0, category_id=category.id),
    )

    task_completed = crud.create_task(
        db_session,
        schemas.TaskCreate(
            title="Task Completed", position=2.0, category_id=category.id
        ),
    )
    task_completed.status = TaskStatus.completed
    task_completed.completed_at = datetime.now()

    task_trash = crud.create_task(
        db_session,
        schemas.TaskCreate(title="Task Trash", position=3.0, category_id=category.id),
    )
    task_trash.status = TaskStatus.trash

    db_session.commit()
    db_session.refresh(task_todo)
    db_session.refresh(task_completed)
    db_session.refresh(task_trash)

    return {
        "todo": task_todo,
        "completed": task_completed,
        "trash": task_trash,
    }


@pytest.fixture(scope="function")
def test_timer_data(db_session: Session) -> dict:
    """
    タイマー機能テスト用のデータをDBに作成し、その情報を辞書で返すフィクスチャ。
    'todo', 'doing', 'paused', 'completed' のタスクと、関連するタイムログを作成する。
    """
    from app import crud, schemas, models
    from app.models import TaskStatus, TimeLog
    from datetime import datetime, timedelta

    category = crud.create_category(
        db_session, schemas.CategoryCreate(name="Timer Test Category", position=1.0)
    )

    # 1. 未着手のタスク
    task_todo = crud.create_task(
        db_session,
        schemas.TaskCreate(title="Task Todo", position=1.0, category_id=category.id),
    )

    # 2. 実行中のタスクとそれに対応するタイムログ
    task_doing = crud.create_task(
        db_session,
        schemas.TaskCreate(title="Task Doing", position=2.0, category_id=category.id),
    )
    task_doing.status = TaskStatus.doing
    db_session.commit()
    time_log_doing = TimeLog(
        task_id=task_doing.id,
        start_time=datetime.now() - timedelta(minutes=10),
        end_time=None,
        entry_type=models.TimeLogEntryType.timer
    )
    db_session.add(time_log_doing)

    # 3. 一時停止中のタスクとそれに対応するタイムログ
    task_paused = crud.create_task(
        db_session,
        schemas.TaskCreate(title="Task Paused", position=3.0, category_id=category.id),
    )
    task_paused.status = TaskStatus.paused
    db_session.commit()
    time_log_paused = TimeLog(
        task_id=task_paused.id,
        start_time=datetime.now() - timedelta(minutes=30),
        end_time=datetime.now() - timedelta(minutes=15),
        duration_seconds=900,
        entry_type=models.TimeLogEntryType.timer
    )
    db_session.add(time_log_paused)

    # 4. 完了済みのタスク
    task_completed = crud.create_task(
        db_session,
        schemas.TaskCreate(
            title="Task Completed", position=4.0, category_id=category.id
        ),
    )
    task_completed.status = TaskStatus.completed
    task_completed.completed_at = datetime.now()

    db_session.commit()

    db_session.refresh(task_todo)
    db_session.refresh(task_doing)
    db_session.refresh(task_paused)
    db_session.refresh(task_completed)
    db_session.refresh(time_log_doing)
    db_session.refresh(time_log_paused)

    return {
        "category": category,
        "todo": task_todo,
        "doing": task_doing,
        "paused": task_paused,
        "completed": task_completed,
        "time_log_doing": time_log_doing,
        "time_log_paused": time_log_paused,
    }

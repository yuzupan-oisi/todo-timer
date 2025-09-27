import os
import time
import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine, text
from sqlalchemy.orm import sessionmaker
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
def db_session():
    """
    各テスト関数に対して、ネストされたトランザクション内でDBセッションを提供する。
    テスト終了後、トランザクションをロールバックして変更を元に戻す。
    """
    connection = engine.connect()
    transaction = connection.begin()
    session = TestingSessionLocal(bind=connection)

    yield session

    session.close()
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
    with TestClient(app) as c:
        yield c

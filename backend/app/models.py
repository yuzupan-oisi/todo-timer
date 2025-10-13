from sqlalchemy import (
    Column,
    Integer,
    String,
    DateTime,
    Float,
    Enum as SQLAlchemyEnum,
    ForeignKey,
)
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from .database import Base
import enum


class Category(Base):
    __tablename__ = "categories"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(255), nullable=False, unique=True)
    position = Column(Float, nullable=False)
    created_at = Column(DateTime, nullable=False, server_default=func.now())
    updated_at = Column(
        DateTime,
        nullable=False,
        server_default=func.now(),
        onupdate=func.now(),
    )

    tasks = relationship("Task", back_populates="category")


class TaskStatus(str, enum.Enum):
    todo = "todo"
    doing = "doing"
    paused = "paused"
    completed = "completed"
    trash = "trash"


class Task(Base):
    __tablename__ = "tasks"

    id = Column(Integer, primary_key=True, index=True)
    category_id = Column(
        Integer, ForeignKey("categories.id", ondelete="CASCADE"), nullable=False
    )
    title = Column(String(255), nullable=False)
    status = Column(SQLAlchemyEnum(TaskStatus), nullable=False, default=TaskStatus.todo)
    position = Column(Float, nullable=False)
    completed_at = Column(DateTime, nullable=True)
    created_at = Column(DateTime, nullable=False, server_default=func.now())
    updated_at = Column(
        DateTime,
        nullable=False,
        server_default=func.now(),
        onupdate=func.now(),
    )

    category = relationship("Category", back_populates="tasks")
    time_logs = relationship("TimeLog", back_populates="task")


class TimeLogEntryType(str, enum.Enum):
    timer = "timer"
    manual = "manual"


class TimeLog(Base):
    __tablename__ = "time_logs"

    id = Column(Integer, primary_key=True, index=True)
    task_id = Column(
        Integer, ForeignKey("tasks.id", ondelete="CASCADE"), nullable=False
    )
    duration_seconds = Column(Integer, nullable=False, default=0)
    entry_type = Column(
        SQLAlchemyEnum(TimeLogEntryType),
        nullable=False,
        default=TimeLogEntryType.timer,
    )
    start_time = Column(DateTime, nullable=True)
    end_time = Column(DateTime, nullable=True)
    entry_date = Column(DateTime, nullable=False, server_default=func.now())
    memo = Column(String(255), nullable=True)

    task = relationship("Task", back_populates="time_logs")

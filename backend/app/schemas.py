from pydantic import BaseModel, ConfigDict, Field
from datetime import datetime
from typing import List, Optional

from .models import TaskStatus


# Task Schemas
class TaskBase(BaseModel):
    title: str = Field(min_length=1, max_length=255)


class TaskCreate(TaskBase):
    category_id: int


class Task(TaskBase):
    id: int
    category_id: int
    status: TaskStatus
    completed_at: Optional[datetime] = None
    created_at: datetime
    updated_at: datetime
    position: float
    time_logs: List["TimeLog"] = []  # time_logsを追加

    @property
    def elapsed_time(self) -> float:
        return sum(log.duration_seconds for log in self.time_logs)

    model_config = ConfigDict(from_attributes=True)


# TimeLog Schemas
class TimeLogBase(BaseModel):
    duration_seconds: int = Field(ge=0)
    memo: Optional[str] = Field(None, max_length=255)


class TimeLogCreate(TimeLogBase):
    task_id: int
    entry_type: str = "timer"
    start_time: Optional[datetime] = None
    end_time: Optional[datetime] = None


class TimeLogUpdate(BaseModel):
    duration_seconds: int = Field(ge=0)
    memo: Optional[str] = Field(None, max_length=255)


class TaskTimeAdjustment(BaseModel):
    duration_seconds_change: int


class TimeLog(TimeLogBase):
    id: int
    task_id: int
    entry_type: str
    entry_date: datetime
    start_time: Optional[datetime] = None
    end_time: Optional[datetime] = None

    model_config = ConfigDict(from_attributes=True)


# Category Schemas
class CategoryBase(BaseModel):
    name: str = Field(min_length=1, max_length=255)


class CategoryCreate(CategoryBase):
    pass


class Category(CategoryBase):
    id: int
    created_at: datetime
    updated_at: datetime
    position: float  # positionをCategoryBaseからCategoryに移動


class CategoryWithSummary(Category):
    total_task_count: int
    untrashed_task_count: int
    completed_task_count: int
    total_elapsed_time: float
    tasks: List[Task] = []  # カテゴリーに紐づくタスクのリスト
    completed_tasks: List[Task] = []  # 完了済みタスクのリストを追加
    trash_tasks: List[Task] = []  # ゴミ箱タスクのリストを追加

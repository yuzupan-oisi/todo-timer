from pydantic import BaseModel, ConfigDict, Field
from datetime import datetime
from typing import List, Optional

from .models import TaskStatus


# TimeLog Schemas (今回はAPIで直接返さないが、Taskスキーマの関連として定義)
class TimeLog(BaseModel):
    id: int
    task_id: int
    start_time: datetime
    end_time: Optional[datetime] = None

    model_config = ConfigDict(from_attributes=True)


# Task Schemas
class TaskBase(BaseModel):
    title: str = Field(min_length=1, max_length=255)


class TaskCreate(TaskBase):
    category_id: int


class Task(TaskBase):
    id: int
    category_id: int
    status: TaskStatus  # Taskモデルにstatusを追加
    completed_at: Optional[datetime] = None
    created_at: datetime
    updated_at: datetime
    elapsed_time: float = 0.0
    position: float  # positionをTaskBaseからTaskに移動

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
    total_elapsed_time: float = 0.0


class CategoryWithSummary(Category):
    total_task_count: int
    completed_task_count: int
    total_elapsed_time: float
    tasks: List[Task] = []  # カテゴリーに紐づくタスクのリスト

from pydantic import BaseModel, ConfigDict, Field  # Import Field

import datetime


# Shared properties
class TaskBase(BaseModel):
    title: str = Field(min_length=1)  # Add min_length validation
    description: str | None = None


# Properties to receive on item creation
class TaskCreate(TaskBase):
    pass


# Properties to return to client
class Task(TaskBase):
    id: int
    created_at: datetime.datetime
    updated_at: datetime.datetime

    model_config = ConfigDict(from_attributes=True)

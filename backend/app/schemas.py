from pydantic import BaseModel, ConfigDict

# Shared properties
class TaskBase(BaseModel):
    title: str
    description: str | None = None

# Properties to receive on item creation
class TaskCreate(TaskBase):
    pass

# Properties to return to client
class Task(TaskBase):
    id: int

    model_config = ConfigDict(from_attributes=True)

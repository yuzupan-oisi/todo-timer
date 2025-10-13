from fastapi import FastAPI

from . import models
from .database import engine
from .error_handlers import add_exception_handlers
from .routers import categories, tasks, timelogs

models.Base.metadata.create_all(bind=engine)

app = FastAPI()

# Add exception handlers
add_exception_handlers(app)


app.include_router(tasks.router)
app.include_router(categories.router)
app.include_router(timelogs.router)


@app.get("/")
def read_root():
    return {"message": "Backend is running!"}

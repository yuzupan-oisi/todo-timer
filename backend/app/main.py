from fastapi import FastAPI

from . import models
from .database import engine
from .routers import tasks, categories

models.Base.metadata.create_all(bind=engine)

app = FastAPI()

app.include_router(tasks.router)
app.include_router(categories.router)


@app.get("/")
def read_root():
    return {"message": "Backend is running!"}


@app.get("/api/hello")
def hello_world():
    return {"message": "Hello from FastAPI!"}

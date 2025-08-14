from fastapi import FastAPI

app = FastAPI()

@app.get("/")
def read_root():
    return {"message": "Backend is running!"}

@app.get("/api/hello")
def hello_world():
    return {"message": "Hello from FastAPI!"}

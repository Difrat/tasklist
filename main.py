from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from config import settings 
from routes import tasks, auth, tags

is_prod = settings.environment.lower() == "prod"

app = FastAPI(
    docs_url=None if is_prod else "/docs",
    redoc_url=None if is_prod else "/redoc",
    openapi_url=None if is_prod else "/openapi.json",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allow_headers=["Authorization", "Content-Type"],
)

app.include_router(tasks.router)
app.include_router(auth.router)
app.include_router(tags.router)
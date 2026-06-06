"""
FastAPI application entry point.

Run with:
    uvicorn app.main:app --reload --port 8000
"""

from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import settings
from app.database import engine, init_database
from app.routes import metrics, websocket


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Initialize database tables and seed data on startup."""
    await init_database()
    yield
    await engine.dispose()


app = FastAPI(
    title="Real-Time Analytics Dashboard API",
    description="REST + WebSocket backend for live KPI analytics",
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origin_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(metrics.router)
app.include_router(websocket.router)


@app.get("/api/health")
async def health_check():
    """Simple health check for deployment and local dev."""
    return {
        "status": "ok",
        "service": "analytics-dashboard-api",
        "database": "sqlite" if settings.is_sqlite else "postgresql",
    }

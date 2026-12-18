"""FastAPI entrypoint for the FoodTrust backend."""

from contextlib import asynccontextmanager
from datetime import datetime, timezone

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.core.config import get_settings
from app.db.database import Base, SessionLocal, engine
from app.db.seed import seed_database
from app.routers import actions_and_admin, auth, complaints, mcp, restaurants

settings = get_settings()


@asynccontextmanager
async def lifespan(_app: FastAPI):
    """Initialize database schema and seed demo data on startup."""
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        seed_database(db)
    finally:
        db.close()
    yield


app = FastAPI(
    title=settings.app_name,
    version=settings.app_version,
    description=(
        "FoodTrust: Affordable food. Informed choices. Better standards. "
        "Backend API for Swiggy Food for Thought 2.0."
    ),
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origin_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router, prefix=settings.api_prefix)
app.include_router(restaurants.router, prefix=settings.api_prefix)
app.include_router(complaints.router, prefix=settings.api_prefix)
app.include_router(actions_and_admin.router, prefix=settings.api_prefix)
app.include_router(mcp.router, prefix=settings.api_prefix)


@app.get("/", tags=["Root"])
def read_root() -> dict[str, str]:
    """Return basic service metadata."""
    return {
        "service": settings.app_name,
        "version": settings.app_version,
        "status": "running",
    }


@app.get("/health", tags=["Health"])
@app.get(f"{settings.api_prefix}/health", tags=["Health"])
def health_check() -> dict[str, str]:
    """Health-check endpoint for service readiness verification."""
    return {
        "status": "healthy",
        "service": settings.app_name,
        "version": settings.app_version,
        "environment": settings.environment,
        "timestamp": datetime.now(timezone.utc).isoformat(),
    }

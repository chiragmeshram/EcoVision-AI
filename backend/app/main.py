from contextlib import asynccontextmanager
from pathlib import Path

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.core.config import get_settings
from app.database import Base, engine
from app.models import User, WasteRecord  # noqa: F401 - register SQLAlchemy models
from app.routes import auth, dashboard, recommendations, waste

settings = get_settings()


@asynccontextmanager
async def lifespan(_: FastAPI):
    Path(settings.UPLOAD_DIR).mkdir(parents=True, exist_ok=True)
    Base.metadata.create_all(bind=engine)
    yield


app = FastAPI(
    title="EcoVision AI API",
    description="AI-Powered Waste Identification and Recycling Recommendation System",
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(waste.router)
app.include_router(recommendations.router)
app.include_router(dashboard.router)


@app.get("/api/health", tags=["System"])
def health_check():
    """Health and AI mode status endpoint."""
    return {
        "status": "ok",
        "app": settings.APP_NAME,
        "ai_mode": "gemini" if settings.is_gemini_configured else "demo",
    }

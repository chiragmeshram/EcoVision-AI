import io
import os
import sys
from pathlib import Path

import pytest
from fastapi.testclient import TestClient
from PIL import Image
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

# Ensure backend/ is on sys.path
BACKEND_DIR = Path(__file__).resolve().parent.parent
if str(BACKEND_DIR) not in sys.path:
    sys.path.insert(0, str(BACKEND_DIR))

from app.core.config import get_settings
from app.database import Base, get_db
from app.main import app


@pytest.fixture()
def test_env(tmp_path, monkeypatch):
    """Create isolated SQLite database and uploads directory per test."""
    db_file = tmp_path / "test_ecovision.db"
    upload_dir = tmp_path / "uploads"
    upload_dir.mkdir(parents=True, exist_ok=True)

    monkeypatch.setenv("DATABASE_URL", f"sqlite:///{db_file.as_posix()}")
    monkeypatch.setenv("UPLOAD_DIR", str(upload_dir))
    monkeypatch.setenv("JWT_SECRET_KEY", "test-secret-key-for-pytest-only-32chars")
    monkeypatch.setenv("GEMINI_API_KEY", "")
    monkeypatch.setenv("MAX_UPLOAD_SIZE_MB", "1")
    get_settings.cache_clear()

    engine = create_engine(
        f"sqlite:///{db_file.as_posix()}",
        connect_args={"check_same_thread": False},
        future=True,
    )
    TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine, future=True)
    Base.metadata.create_all(bind=engine)

    def override_get_db():
        db = TestingSessionLocal()
        try:
            yield db
        finally:
            db.close()

    app.dependency_overrides[get_db] = override_get_db

    with TestClient(app) as client:
        yield client

    app.dependency_overrides.clear()
    engine.dispose()
    get_settings.cache_clear()


def make_test_image_bytes(
    fmt: str = "PNG",
    size: tuple[int, int] = (64, 64),
    color: tuple[int, int, int] = (40, 140, 210),
    striped: bool = True,
) -> bytes:
    """Generate a valid in-memory image for upload tests."""
    img = Image.new("RGB", size, color)
    if striped:
        # Draw variation so blank-image variance check passes cleanly
        for x in range(0, size[0], 4):
            for y in range(0, size[1], 4):
                img.putpixel((x, y), (220, 230, 240))
    buf = io.BytesIO()
    img.save(buf, format=fmt)
    return buf.getvalue()

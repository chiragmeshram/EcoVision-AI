import io
import uuid
from pathlib import Path
from typing import Tuple

from fastapi import HTTPException, UploadFile, status
from PIL import Image, UnidentifiedImageError

from app.core.config import get_settings

ALLOWED_EXTENSIONS = {".jpg", ".jpeg", ".png", ".webp"}
ALLOWED_CONTENT_TYPES = {"image/jpeg", "image/png", "image/webp"}
PIL_FORMAT_TO_EXT_MIME = {
    "JPEG": (".jpg", "image/jpeg"),
    "PNG": (".png", "image/png"),
    "WEBP": (".webp", "image/webp"),
}


async def validate_and_save_image(file: UploadFile) -> Tuple[str, bytes, str]:
    """
    Validate uploaded image by extension, MIME type, actual image content, and file size.
    Saves the file using a generated safe UUID filename and returns (filename, bytes, mime_type).
    """
    settings = get_settings()

    if not file or not file.filename:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="No image file provided.",
        )

    ext = Path(file.filename).suffix.lower()
    if ext not in ALLOWED_EXTENSIONS:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Unsupported image format. Please upload a JPG, JPEG, PNG, or WEBP image.",
        )

    if file.content_type and file.content_type.lower() not in ALLOWED_CONTENT_TYPES:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Unsupported media type. Only JPEG, PNG, and WEBP images are accepted.",
        )

    raw_bytes = await file.read()
    if not raw_bytes:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Uploaded image file is empty.",
        )

    if len(raw_bytes) > settings.max_upload_size_bytes:
        raise HTTPException(
            status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
            detail=f"Image exceeds the maximum allowed size of {settings.MAX_UPLOAD_SIZE_MB} MB.",
        )

    try:
        with Image.open(io.BytesIO(raw_bytes)) as img:
            img.verify()
        with Image.open(io.BytesIO(raw_bytes)) as img_check:
            fmt = (img_check.format or "").upper()
            width, height = img_check.size
    except (UnidentifiedImageError, OSError, ValueError):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid or corrupted image file. Please upload a valid JPG, PNG, or WEBP image.",
        )

    if fmt not in PIL_FORMAT_TO_EXT_MIME:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Unsupported image encoding. Only JPEG, PNG, and WEBP are supported.",
        )

    if width < 16 or height < 16:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Image resolution is too small for reliable waste identification.",
        )

    safe_ext, normalized_mime = PIL_FORMAT_TO_EXT_MIME[fmt]
    safe_filename = f"{uuid.uuid4().hex}{safe_ext}"

    upload_dir = Path(settings.UPLOAD_DIR)
    upload_dir.mkdir(parents=True, exist_ok=True)
    target_path = upload_dir / safe_filename
    target_path.write_bytes(raw_bytes)

    return safe_filename, raw_bytes, normalized_mime


def get_saved_image_path(filename: str) -> Path:
    """Resolve a stored upload filename safely within UPLOAD_DIR."""
    settings = get_settings()
    upload_dir = Path(settings.UPLOAD_DIR).resolve()
    safe_name = Path(filename).name
    resolved = (upload_dir / safe_name).resolve()
    if resolved.parent != upload_dir:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid image path.",
        )
    return resolved


def delete_saved_image(filename: str) -> None:
    """Remove an uploaded image file if it exists."""
    try:
        path = get_saved_image_path(filename)
        if path.is_file():
            path.unlink()
    except HTTPException:
        pass

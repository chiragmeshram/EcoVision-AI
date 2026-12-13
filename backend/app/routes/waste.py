from typing import Optional
from fastapi import APIRouter, Depends, File, HTTPException, Query, UploadFile, status
from fastapi.responses import FileResponse
from sqlalchemy.orm import Session

from app.core.security import get_current_user
from app.database import get_db
from app.models.user import User
from app.models.waste_record import WasteRecord
from app.schemas.waste import (
    WasteAnalysisResponse,
    WasteHistoryResponse,
    WasteRecordResponse,
)
from app.services.ai_service import (
    AIServiceUnavailableError,
    UnrelatedOrUncertainWasteError,
    analyze_waste_image,
)
from app.services.recommendation_service import (
    SUPPORTED_CATEGORIES,
    get_recommendation_by_category,
)
from app.services.storage_service import (
    delete_saved_image,
    get_saved_image_path,
    validate_and_save_image,
)

router = APIRouter(prefix="/api/waste", tags=["Waste Identification"])


def _get_owned_record(db: Session, record_id: int, user_id: int) -> WasteRecord:
    record = (
        db.query(WasteRecord)
        .filter(WasteRecord.id == record_id, WasteRecord.user_id == user_id)
        .first()
    )
    if not record:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Waste record not found.",
        )
    return record


@router.post("/analyze", response_model=WasteAnalysisResponse, status_code=status.HTTP_201_CREATED)
async def analyze_waste(
    file: UploadFile = File(...),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Upload a waste image, classify it via Gemini Vision (or Demo Mode), store result, and return recommendations."""
    saved_filename, image_bytes, mime_type = await validate_and_save_image(file)

    try:
        result = analyze_waste_image(
            image_bytes=image_bytes,
            mime_type=mime_type,
            original_filename=file.filename or "",
        )
    except UnrelatedOrUncertainWasteError as exc:
        delete_saved_image(saved_filename)
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail=str(exc),
        ) from exc
    except AIServiceUnavailableError as exc:
        delete_saved_image(saved_filename)
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail=str(exc),
        ) from exc
    except Exception:
        delete_saved_image(saved_filename)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="An unexpected error occurred while analyzing the waste image.",
        )

    record = WasteRecord(
        user_id=current_user.id,
        image_filename=saved_filename,
        waste_name=result.waste_name,
        category=result.category,
        material_type=result.material_type,
        biodegradable=result.biodegradable,
        confidence=result.confidence,
        ai_explanation=result.ai_explanation,
        suggested_bin=result.suggested_bin,
        is_demo=result.is_demo,
    )
    db.add(record)
    db.commit()
    db.refresh(record)

    recommendation = get_recommendation_by_category(record.category)
    return WasteAnalysisResponse(
        record=WasteRecordResponse.model_validate(record),
        recommendation=recommendation,
        analysis_mode="demo" if record.is_demo else "gemini",
    )


@router.get("/history", response_model=WasteHistoryResponse)
def get_waste_history(
    category: Optional[str] = Query(default=None, description="Optional category filter"),
    limit: int = Query(default=50, ge=1, le=200),
    offset: int = Query(default=0, ge=0),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Return waste identification history belonging to the authenticated user."""
    query = db.query(WasteRecord).filter(WasteRecord.user_id == current_user.id)

    if category:
        normalized = category.strip().title()
        if normalized not in SUPPORTED_CATEGORIES:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Invalid category filter. Supported categories: {', '.join(SUPPORTED_CATEGORIES)}.",
            )
        query = query.filter(WasteRecord.category == normalized)

    total = query.count()
    records = (
        query.order_by(WasteRecord.created_at.desc(), WasteRecord.id.desc())
        .offset(offset)
        .limit(limit)
        .all()
    )

    return WasteHistoryResponse(
        items=[WasteRecordResponse.model_validate(r) for r in records],
        total=total,
    )


@router.get("/{record_id}", response_model=WasteAnalysisResponse)
def get_waste_record(
    record_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Return a specific waste record and its recycling recommendation for the owning user."""
    record = _get_owned_record(db, record_id, current_user.id)
    recommendation = get_recommendation_by_category(record.category)
    return WasteAnalysisResponse(
        record=WasteRecordResponse.model_validate(record),
        recommendation=recommendation,
        analysis_mode="demo" if record.is_demo else "gemini",
    )


@router.get("/{record_id}/image")
def get_waste_record_image(
    record_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Securely serve the uploaded image file only to the record's owner."""
    record = _get_owned_record(db, record_id, current_user.id)
    image_path = get_saved_image_path(record.image_filename)
    if not image_path.is_file():
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Stored waste image file could not be found.",
        )
    return FileResponse(path=str(image_path))


@router.delete("/{record_id}", status_code=status.HTTP_200_OK)
def delete_waste_record(
    record_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Delete a waste record and its stored image for the owning user."""
    record = _get_owned_record(db, record_id, current_user.id)
    filename = record.image_filename
    db.delete(record)
    db.commit()
    delete_saved_image(filename)
    return {"message": "Waste record deleted successfully.", "id": record_id}

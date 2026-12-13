from fastapi import APIRouter, Depends
from sqlalchemy import func
from sqlalchemy.orm import Session

from app.core.config import get_settings
from app.core.security import get_current_user
from app.database import get_db
from app.models.user import User
from app.models.waste_record import WasteRecord
from app.schemas.waste import (
    CategoryCount,
    DashboardStatsResponse,
    WasteRecordResponse,
)
from app.services.recommendation_service import SUPPORTED_CATEGORIES

router = APIRouter(prefix="/api/dashboard", tags=["Dashboard & Analytics"])


@router.get("/stats", response_model=DashboardStatsResponse)
def get_dashboard_stats(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Return real database statistics, category counts, and recent history for the logged-in user."""
    settings = get_settings()

    category_rows = (
        db.query(WasteRecord.category, func.count(WasteRecord.id))
        .filter(WasteRecord.user_id == current_user.id)
        .group_by(WasteRecord.category)
        .all()
    )
    counts_by_cat = {cat: 0 for cat in SUPPORTED_CATEGORIES}
    for cat, count in category_rows:
        if cat in counts_by_cat:
            counts_by_cat[cat] = int(count)

    total_identified = sum(counts_by_cat.values())

    biodegradable_count = (
        db.query(func.count(WasteRecord.id))
        .filter(WasteRecord.user_id == current_user.id, WasteRecord.biodegradable.is_(True))
        .scalar()
        or 0
    )
    non_biodegradable_count = max(total_identified - int(biodegradable_count), 0)

    distribution = [
        CategoryCount(
            category=cat,
            count=counts_by_cat[cat],
            percentage=round((counts_by_cat[cat] / total_identified) * 100, 1)
            if total_identified > 0
            else 0.0,
        )
        for cat in SUPPORTED_CATEGORIES
    ]

    recent = (
        db.query(WasteRecord)
        .filter(WasteRecord.user_id == current_user.id)
        .order_by(WasteRecord.created_at.desc(), WasteRecord.id.desc())
        .limit(5)
        .all()
    )

    return DashboardStatsResponse(
        total_identified=total_identified,
        plastic_count=counts_by_cat["Plastic"],
        paper_count=counts_by_cat["Paper"],
        metal_count=counts_by_cat["Metal"],
        glass_count=counts_by_cat["Glass"],
        organic_count=counts_by_cat["Organic"],
        biodegradable_count=int(biodegradable_count),
        non_biodegradable_count=non_biodegradable_count,
        category_distribution=distribution,
        recent_records=[WasteRecordResponse.model_validate(r) for r in recent],
        ai_mode="gemini" if settings.is_gemini_configured else "demo",
    )

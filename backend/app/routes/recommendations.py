from typing import List
from fastapi import APIRouter

from app.schemas.waste import RecommendationResponse
from app.services.recommendation_service import (
    get_all_recommendations,
    get_recommendation_by_category,
)

router = APIRouter(prefix="/api/recommendations", tags=["Recycling Recommendations"])


@router.get("", response_model=List[RecommendationResponse])
def list_recommendations():
    """Return recycling guidelines for all five supported waste categories."""
    return get_all_recommendations()


@router.get("/{category}", response_model=RecommendationResponse)
def get_category_recommendation(category: str):
    """Return category-specific recycling instructions, preparation steps, and disposal methods."""
    return get_recommendation_by_category(category)

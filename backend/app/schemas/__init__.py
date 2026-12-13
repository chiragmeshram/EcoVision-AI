from app.schemas.auth import TokenResponse, UserCreate, UserLogin, UserResponse
from app.schemas.waste import (
    CategoryCount,
    DashboardStatsResponse,
    RecommendationResponse,
    WasteAnalysisResponse,
    WasteHistoryResponse,
    WasteRecordResponse,
)

__all__ = [
    "UserCreate",
    "UserLogin",
    "UserResponse",
    "TokenResponse",
    "RecommendationResponse",
    "WasteRecordResponse",
    "WasteAnalysisResponse",
    "WasteHistoryResponse",
    "CategoryCount",
    "DashboardStatsResponse",
]

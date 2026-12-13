from datetime import datetime
from typing import List, Literal, Optional
from pydantic import BaseModel, ConfigDict


WasteCategory = Literal["Plastic", "Paper", "Metal", "Glass", "Organic"]


class RecommendationResponse(BaseModel):
    category: WasteCategory
    suggested_bin: str
    summary: str
    key_guidelines: List[str]
    recycling_instructions: List[str]
    disposal_method: str
    preparation_steps: List[str]
    environmental_benefits: List[str]
    local_facility_note: str


class WasteRecordResponse(BaseModel):
    id: int
    user_id: int
    image_filename: str
    waste_name: str
    category: str
    material_type: str
    biodegradable: bool
    confidence: Optional[float] = None
    ai_explanation: str
    suggested_bin: str
    is_demo: bool
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


class WasteAnalysisResponse(BaseModel):
    record: WasteRecordResponse
    recommendation: RecommendationResponse
    analysis_mode: Literal["gemini", "demo"]


class WasteHistoryResponse(BaseModel):
    items: List[WasteRecordResponse]
    total: int


class CategoryCount(BaseModel):
    category: WasteCategory
    count: int
    percentage: float


class DashboardStatsResponse(BaseModel):
    total_identified: int
    plastic_count: int
    paper_count: int
    metal_count: int
    glass_count: int
    organic_count: int
    biodegradable_count: int
    non_biodegradable_count: int
    category_distribution: List[CategoryCount]
    recent_records: List[WasteRecordResponse]
    ai_mode: Literal["gemini", "demo"]

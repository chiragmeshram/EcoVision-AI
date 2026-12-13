import io
from dataclasses import dataclass
from pathlib import Path
from typing import Literal, Optional

from google import genai
from google.genai import types
from PIL import Image, ImageStat
from pydantic import BaseModel, Field

from app.core.config import get_settings
from app.services.recommendation_service import (
    SUPPORTED_CATEGORIES,
    get_recommendation_by_category,
)


class UnrelatedOrUncertainWasteError(Exception):
    """Raised when the uploaded image is unrelated to waste or cannot be classified reliably."""


class AIServiceUnavailableError(Exception):
    """Raised when the external Gemini API call fails unexpectedly."""


class GeminiWasteSchema(BaseModel):
    is_valid_waste: bool = Field(
        description="True only if the image clearly shows a disposable, recyclable, or waste item."
    )
    rejection_reason: Optional[str] = Field(
        default=None,
        description="Reason for rejecting if is_valid_waste is false (e.g., selfie, landscape, blank, blurry).",
    )
    waste_name: str = Field(
        description="Specific name of the identified waste item, e.g., 'PET Plastic Water Bottle'."
    )
    category: Literal["Plastic", "Paper", "Metal", "Glass", "Organic", "Unsupported"] = Field(
        description="Primary material category strictly from Plastic, Paper, Metal, Glass, Organic, or Unsupported."
    )
    material_type: str = Field(
        description="Specific material composition, e.g., 'PET (#1 Plastic)', 'Corrugated Cardboard', 'Aluminum'."
    )
    biodegradable: bool = Field(
        description="Whether the primary waste material is naturally biodegradable."
    )
    confidence: Optional[float] = Field(
        default=None,
        ge=0.0,
        le=1.0,
        description="Model confidence between 0.0 and 1.0.",
    )
    suggested_bin: str = Field(
        description="Recommended waste bin category, e.g., 'Dry Recyclables Bin' or 'Compost / Wet Waste Bin'."
    )
    explanation: str = Field(
        description="Concise 1-2 sentence explanation of the material identification."
    )


@dataclass
class WasteClassificationOutput:
    waste_name: str
    category: str
    material_type: str
    biodegradable: bool
    confidence: Optional[float]
    ai_explanation: str
    suggested_bin: str
    is_demo: bool


MIN_CONFIDENCE_THRESHOLD = 0.45

GEMINI_PROMPT = """
You are an expert waste sorting and material classification vision system for EcoVision AI.

Analyze the provided image carefully:
1. Determine whether the image actually shows a waste item, recyclable object, food/organic scrap, or disposable packaging.
   - If the image is unrelated to waste (e.g., human portrait/selfie, scenic landscape, screenshot, meme, pet, blank/solid image, or too blurry/dark to identify), set `is_valid_waste` to false and provide a brief `rejection_reason`.
2. If it is a valid waste or recyclable item, identify the PRIMARY waste material and classify it into ONE of these five supported categories ONLY:
   - Plastic
   - Paper
   - Metal
   - Glass
   - Organic
   If the primary item does not fit any of those five categories (e.g., electronics, hazardous chemicals, textiles, mixed unknown), set `is_valid_waste` to false, `category` to "Unsupported", and explain in `rejection_reason`.
3. Provide:
   - `waste_name`: concise common name of the item.
   - `material_type`: specific material type (e.g. "PET (#1 Plastic)", "Uncoated Kraft Paperboard", "Aluminum Alloy", "Clear Soda-Lime Glass", "Plant / Food Biomass").
   - `biodegradable`: true only for Organic (and uncoated pure organic fibers if categorized as Organic), false for Plastic/Metal/Glass and standard Paper/Cardboard recyclables unless purely organic compostable scrap.
   - `confidence`: numeric score between 0.0 and 1.0 reflecting visual certainty.
   - `suggested_bin`: practical bin label.
   - `explanation`: 1-2 clear sentences explaining the visual cues used to classify the item.
""".strip()


DEMO_SAMPLES = {
    "Plastic": {
        "waste_name": "Plastic Beverage Bottle (Sample)",
        "material_type": "PET (#1 Polyethylene Terephthalate)",
        "biodegradable": False,
        "detail": "Simulated sample selected for demonstration because the Gemini API key is not configured.",
    },
    "Paper": {
        "waste_name": "Corrugated Cardboard / Paper Packaging (Sample)",
        "material_type": "Uncoated Cellulosic Paperboard",
        "biodegradable": False,
        "detail": "Simulated sample selected for demonstration because the Gemini API key is not configured.",
    },
    "Metal": {
        "waste_name": "Aluminum Beverage Can (Sample)",
        "material_type": "Aluminum Alloy",
        "biodegradable": False,
        "detail": "Simulated sample selected for demonstration because the Gemini API key is not configured.",
    },
    "Glass": {
        "waste_name": "Clear Glass Jar / Bottle (Sample)",
        "material_type": "Soda-Lime Container Glass",
        "biodegradable": False,
        "detail": "Simulated sample selected for demonstration because the Gemini API key is not configured.",
    },
    "Organic": {
        "waste_name": "Organic Food / Plant Waste (Sample)",
        "material_type": "Biodegradable Plant Biomass",
        "biodegradable": True,
        "detail": "Simulated sample selected for demonstration because the Gemini API key is not configured.",
    },
}

FILENAME_KEYWORDS = {
    "Plastic": ("plastic", "bottle", "pet", "hdpe", "wrapper", "polythene", "cup", "straw", "container"),
    "Paper": ("paper", "cardboard", "carton", "newspaper", "magazine", "box", "envelope", "book"),
    "Metal": ("metal", "can", "aluminum", "aluminium", "steel", "tin", "foil", "soda"),
    "Glass": ("glass", "jar", "wine", "beer", "mirror", "vase"),
    "Organic": ("organic", "food", "fruit", "vegetable", "banana", "apple", "peel", "leaf", "compost", "coffee"),
}

UNRELATED_DEMO_KEYWORDS = ("unrelated", "selfie", "portrait", "landscape", "screenshot", "blank")


def _classify_with_gemini(image_bytes: bytes, mime_type: str) -> WasteClassificationOutput:
    settings = get_settings()
    try:
        client = genai.Client(api_key=settings.GEMINI_API_KEY)
        response = client.models.generate_content(
            model=settings.GEMINI_MODEL,
            contents=[
                types.Part.from_bytes(data=image_bytes, mime_type=mime_type),
                GEMINI_PROMPT,
            ],
            config=types.GenerateContentConfig(
                response_mime_type="application/json",
                response_schema=GeminiWasteSchema,
                temperature=0.1,
            ),
        )
    except Exception as exc:
        raise AIServiceUnavailableError(
            f"Gemini Vision API request failed: {exc}"
        ) from exc

    parsed = getattr(response, "parsed", None)
    if parsed is None:
        raw_text = getattr(response, "text", "") or ""
        try:
            parsed = GeminiWasteSchema.model_validate_json(raw_text)
        except Exception as exc:
            raise AIServiceUnavailableError(
                "Gemini Vision API returned an unexpected response format."
            ) from exc

    if not parsed.is_valid_waste:
        reason = parsed.rejection_reason or (
            "The uploaded image does not appear to contain a recognizable waste item in our five supported categories."
        )
        raise UnrelatedOrUncertainWasteError(reason)

    if parsed.category not in SUPPORTED_CATEGORIES:
        raise UnrelatedOrUncertainWasteError(
            f"Identified item falls outside the five supported categories ({', '.join(SUPPORTED_CATEGORIES)})."
        )

    if parsed.confidence is not None and parsed.confidence < MIN_CONFIDENCE_THRESHOLD:
        raise UnrelatedOrUncertainWasteError(
            "Prediction confidence is too low to classify reliably. Please upload a clearer, well-lit photo of a single waste item."
        )

    rec = get_recommendation_by_category(parsed.category)
    return WasteClassificationOutput(
        waste_name=parsed.waste_name.strip(),
        category=parsed.category,
        material_type=parsed.material_type.strip(),
        biodegradable=parsed.biodegradable,
        confidence=round(float(parsed.confidence), 4) if parsed.confidence is not None else None,
        ai_explanation=parsed.explanation.strip(),
        suggested_bin=(parsed.suggested_bin or rec.suggested_bin).strip(),
        is_demo=False,
    )


def _classify_demo_mode(image_bytes: bytes, original_filename: str) -> WasteClassificationOutput:
    """
    Simulated fallback used ONLY when GEMINI_API_KEY is not configured.
    Never sets a fake AI confidence score and always labels the output as Demo Mode.
    """
    stem = Path(original_filename or "").stem.lower()
    if any(word in stem for word in UNRELATED_DEMO_KEYWORDS):
        raise UnrelatedOrUncertainWasteError(
            "Demo Mode rejection: image appears unrelated to waste. Please upload a clear photo of Plastic, Paper, Metal, Glass, or Organic waste."
        )

    # Check if image is completely blank / uniform solid color
    with Image.open(io.BytesIO(image_bytes)) as img:
        rgb = img.convert("RGB")
        stat = ImageStat.Stat(rgb)
        if max(stat.stddev) < 1.0:
            raise UnrelatedOrUncertainWasteError(
                "Uploaded image appears blank or lacks visual detail. Please upload a clear photo of a waste item."
            )
        r_mean, g_mean, b_mean = stat.mean

    selected_category = None
    for category, keywords in FILENAME_KEYWORDS.items():
        if any(kw in stem for kw in keywords):
            selected_category = category
            break

    if selected_category is None:
        # Deterministic visual color heuristic for generic filenames (e.g. photo.jpg)
        if g_mean > r_mean + 8 and g_mean > b_mean + 8:
            selected_category = "Organic"
        elif b_mean > r_mean + 10 and b_mean >= g_mean:
            selected_category = "Plastic"
        elif r_mean > 185 and g_mean > 175 and b_mean > 155:
            selected_category = "Paper"
        elif abs(r_mean - g_mean) < 12 and abs(g_mean - b_mean) < 12 and r_mean > 120:
            selected_category = "Metal"
        else:
            selected_category = "Glass"

    sample = DEMO_SAMPLES[selected_category]
    rec = get_recommendation_by_category(selected_category)

    return WasteClassificationOutput(
        waste_name=sample["waste_name"],
        category=selected_category,
        material_type=sample["material_type"],
        biodegradable=sample["biodegradable"],
        confidence=None,
        ai_explanation=f"[Demo Mode — Gemini API key not configured] {sample['detail']}",
        suggested_bin=rec.suggested_bin,
        is_demo=True,
    )


def analyze_waste_image(
    image_bytes: bytes,
    mime_type: str,
    original_filename: str = "",
) -> WasteClassificationOutput:
    """Analyze a waste image using Gemini Vision API when configured, or clearly labeled Demo Mode otherwise."""
    settings = get_settings()
    if settings.is_gemini_configured:
        return _classify_with_gemini(image_bytes=image_bytes, mime_type=mime_type)
    return _classify_demo_mode(image_bytes=image_bytes, original_filename=original_filename)

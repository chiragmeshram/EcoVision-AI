from datetime import datetime, timezone
from sqlalchemy import Boolean, Column, DateTime, Float, ForeignKey, Integer, String, Text
from sqlalchemy.orm import relationship

from app.database import Base


class WasteRecord(Base):
    """Stored waste identification result belonging to a user."""

    __tablename__ = "waste_records"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(
        Integer,
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    image_filename = Column(String(255), nullable=False)
    waste_name = Column(String(200), nullable=False)
    category = Column(String(50), nullable=False, index=True)
    material_type = Column(String(120), nullable=False)
    biodegradable = Column(Boolean, nullable=False, default=False)
    confidence = Column(Float, nullable=True)
    ai_explanation = Column(Text, nullable=False)
    suggested_bin = Column(String(120), nullable=False)
    is_demo = Column(Boolean, nullable=False, default=False)
    created_at = Column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        nullable=False,
    )

    user = relationship("User", back_populates="waste_records")

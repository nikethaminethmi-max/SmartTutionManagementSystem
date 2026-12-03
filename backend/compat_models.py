from datetime import datetime, timezone

from sqlalchemy import Column, DateTime, Integer, String, UniqueConstraint
from sqlalchemy.types import JSON

from database import Base


def utc_now():
    return datetime.now(timezone.utc).replace(tzinfo=None)


class FrontendRecord(Base):
    """Persist frontend-specific records that do not have a legacy SQL model."""

    __tablename__ = "frontend_records"
    __table_args__ = (
        UniqueConstraint("category", "external_id", name="uq_frontend_record_id"),
    )

    id = Column(Integer, primary_key=True, index=True)
    category = Column(String, nullable=False, index=True)
    external_id = Column(String, nullable=False)
    payload = Column(JSON, nullable=False)
    created_at = Column(DateTime, nullable=False, default=utc_now)
    updated_at = Column(
        DateTime, nullable=False, default=utc_now, onupdate=utc_now
    )


class FrontendSetting(Base):
    __tablename__ = "frontend_settings"

    key = Column(String, primary_key=True)
    value = Column(JSON, nullable=False)
    updated_at = Column(
        DateTime, nullable=False, default=utc_now, onupdate=utc_now
    )
